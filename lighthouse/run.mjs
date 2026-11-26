import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { launch } from 'chrome-launcher'
import lighthouse from 'lighthouse'
import desktopConfig from 'lighthouse/core/config/desktop-config.js'
import { CATEGORIES, PAGES, PORT, PROFILES, RUNS, TARGETS } from './config.mjs'
import { startStaticServer } from './static-server.mjs'

const require = createRequire(import.meta.url)
const REPORTS_DIR = path.resolve('lighthouse/reports')
const BASE_URL = `http://localhost:${PORT}`

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

async function audit(chrome, url, profile) {
  const flags = { port: chrome.port, output: ['html', 'json'], onlyCategories: CATEGORIES, logLevel: 'error' }
  const config = profile === 'desktop' ? desktopConfig : undefined
  const result = await lighthouse(url, flags, config)
  if (!result) throw new Error(`Lighthouse returned no result for ${url}`)
  return result
}

async function main() {
  await mkdir(REPORTS_DIR, { recursive: true })
  const server = await startStaticServer(PORT)
  const chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox'] })
  const summary = []

  try {
    for (const page of PAGES) {
      for (const profile of PROFILES) {
        const runs = []

        for (let run = 1; run <= RUNS; run += 1) {
          const result = await audit(chrome, `${BASE_URL}${page.path}`, profile)
          const [html, json] = result.report
          const base = `${page.name}-${profile}-${run}`
          await writeFile(path.join(REPORTS_DIR, `${base}.html`), html)
          await writeFile(path.join(REPORTS_DIR, `${base}.json`), json)

          const { categories, audits } = result.lhr
          runs.push({
            scores: Object.fromEntries(CATEGORIES.map((id) => [id, Math.round((categories[id]?.score ?? 0) * 100)])),
            lcp: audits['largest-contentful-paint']?.numericValue ?? 0,
            cls: audits['cumulative-layout-shift']?.numericValue ?? 0,
            tbt: audits['total-blocking-time']?.numericValue ?? 0,
          })
          console.log(`${base}`, runs.at(-1).scores)
        }

        summary.push({
          page: page.name,
          path: page.path,
          profile,
          median: Object.fromEntries(CATEGORIES.map((id) => [id, median(runs.map((item) => item.scores[id]))])),
          lcpMs: Math.round(median(runs.map((item) => item.lcp))),
          cls: Number(median(runs.map((item) => item.cls)).toFixed(3)),
          tbtMs: Math.round(median(runs.map((item) => item.tbt))),
          runs,
        })
      }
    }
  } finally {
    await chrome.kill()
    server.close()
  }

  const environment = {
    date: new Date().toISOString(),
    lighthouse: require('lighthouse/package.json').version,
    chromeLauncher: require('chrome-launcher/package.json').version,
    node: process.version,
    os: `${os.type()} ${os.release()} (${os.arch()})`,
    cpu: os.cpus()[0]?.model ?? 'unknown',
    build: 'vite build with VITE_ENABLE_MOCKS=true, served precompressed with Brotli 11 and immutable caching (lighthouse/static-server.mjs)',
    scenario: 'default (fixed 120ms latency)',
    runsPerProfile: RUNS,
  }

  await writeFile(path.join(REPORTS_DIR, 'summary.json'), JSON.stringify({ environment, targets: TARGETS, summary }, null, 2))

  const rows = summary.map(
    (item) =>
      `| ${item.page} | ${item.profile} | ${item.median.performance} | ${item.median.accessibility} | ${item.median['best-practices']} | ${item.median.seo} | ${item.lcpMs} | ${item.cls} | ${item.tbtMs} |`,
  )
  const markdown = [
    '# Lighthouse Summary',
    '',
    `Generated on ${environment.date} with Lighthouse ${environment.lighthouse}, Node ${environment.node}, ${environment.os}.`,
    `Build: ${environment.build}. Scenario: ${environment.scenario}. Median of ${RUNS} runs per page and profile.`,
    '',
    '| Page | Profile | Performance | Accessibility | Best Practices | SEO | LCP (ms) | CLS | TBT (ms) |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...rows,
    '',
  ].join('\n')
  await writeFile(path.join(REPORTS_DIR, 'summary.md'), markdown)
  console.log(markdown)
}

await main()
