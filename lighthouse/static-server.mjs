import { readdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { brotliCompressSync, constants } from 'node:zlib'

const ROOT = path.resolve('dist')
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
}
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.json', '.txt'])

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => {
      const full = path.join(directory, entry.name)
      return entry.isDirectory() ? listFiles(full) : [full]
    }),
  )
  return nested.flat()
}

async function loadAssets() {
  const assets = new Map()

  for (const file of await listFiles(ROOT)) {
    const extension = path.extname(file)
    const raw = await readFile(file)
    const brotli = COMPRESSIBLE.has(extension)
      ? brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } })
      : null
    const urlPath = `/${path.relative(ROOT, file).split(path.sep).join('/')}`
    assets.set(urlPath, { raw, brotli, extension, immutable: urlPath.startsWith('/assets/') })
  }

  return assets
}

export async function startStaticServer(port) {
  const assets = await loadAssets()
  const fallback = assets.get('/index.html')

  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost')
    const asset = assets.get(decodeURIComponent(url.pathname)) ?? fallback
    const acceptsBrotli = /\bbr\b/.test(request.headers['accept-encoding'] ?? '')

    response.setHeader('Content-Type', TYPES[asset.extension] ?? 'application/octet-stream')
    response.setHeader('Cache-Control', asset.immutable ? 'public, max-age=31536000, immutable' : 'no-cache')

    if (asset.brotli) response.setHeader('Vary', 'Accept-Encoding')

    if (asset.brotli && acceptsBrotli) {
      response.setHeader('Content-Encoding', 'br')
      response.end(asset.brotli)
    } else {
      response.end(asset.raw)
    }
  })

  return new Promise((resolve) => server.listen(port, () => resolve(server)))
}
