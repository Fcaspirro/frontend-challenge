# Lighthouse Audit

## Running

```bash
npm run build
npm run lighthouse
```

`run.mjs` serves the build at `http://localhost:4180` through `static-server.mjs`, which precompresses every asset with Brotli 11 and sends immutable cache headers for hashed files, like Vercel. Lighthouse then runs 3 times per page and profile. The versioned configuration lives in `config.mjs`. Each run writes HTML and JSON to `reports/`, and medians go to `reports/summary.md` and `reports/summary.json`.

## Environment

| Item | Value |
| --- | --- |
| Date | 2026-11-26 |
| Lighthouse | 13.6.0 |
| Chrome | HeadlessChrome 153 |
| chrome-launcher | 1.2.3 |
| Node.js | 22.23.5 |
| OS | Linux x64, Intel Xeon 2.10 GHz, 2 cores (Lighthouse benchmark index about 2350) |
| Build | `vite build` with `VITE_ENABLE_MOCKS=true` |
| Mock scenario | `default`, fixed 120ms latency |
| Mobile profile | Simulated slow 4G (150ms RTT, about 1.6 Mbps) and 4x CPU slowdown |
| Desktop profile | Lighthouse desktop preset, 40ms RTT, 10 Mbps, no CPU slowdown |

## Results (median of 3 runs)

| Page | Profile | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | mobile | 🟠 80 | 🟢 100 | 🟢 100 | 🟢 100 | 3.4s | 0.018 | 456ms |
| Home | desktop | 🟢 100 | 🟢 100 | 🟢 100 | 🟢 100 | 0.8s | 0.005 | 9ms |
| Detail | mobile | 🟠 85 | 🟢 100 | 🟢 100 | 🟢 100 | 3.4s | 0 | 333ms |
| Detail | desktop | 🟢 100 | 🟢 100 | 🟢 100 | 🟢 100 | 0.7s | 0 | 0ms |

Targets are Performance 90, Accessibility 95, Best Practices 95 and SEO 90. Mobile runs vary by about 5 points between runs on this machine (individual home runs ranged from 75 to 89).

## Analysis

**Why mobile performance is below target.** In the demo build the API itself runs in the browser. MSW, its handlers and the fixtures must download and start before the first request, and the LCP image depends on that response. Lighthouse multiplies every main thread task by 4 in the mobile profile, so module evaluation, the mock request handling and the React renders add up to about 450ms of TBT and push LCP past 3s. The causes are the in browser mock server and the CPU cost of evaluating the app on a 4x slower device, not images, fonts or layout shifts. A build backed by a real API would not ship the mock chunk.

**Optimizations applied**

| Change | Effect |
| --- | --- |
| Precompressed Brotli in the audit server | The previous server compressed on every request, which inflated the measured server time |
| `tldts` resolved to a small registrable domain helper (`vite.config.ts`) | MSW's cookie store pulled in the full public suffix list. The mocks never set cookies, so the MSW chunk went from 176 KB to 62 KB gzip in every build, not only in the audit |
| Vendor and shell chunks, plus a modulepreload for the mock server | All startup code is discovered from the HTML in one round trip instead of about 30 small chunks |
| Socket.IO client loaded after the first render | About 30 KB left the startup path. Realtime connects right after the app mounts |
| Desktop only filters, sort and spotlight mounted only on wide screens | Removed hidden React work and a forced layout from the mobile render |
| First render inside `startTransition` | React can yield while it builds the first screen |
| Earlier work kept | Hero preload with high priority, sized images, `min-h-dvh` on `main`, scenario panel loaded after 2.5s, tree shakable icons, Latin subset of Roboto Mono |

**Not applied on purpose.** Skipping MSW during the audit, inlining API data in the HTML or lowering the mock latency would raise the score only for the audit, which the brief rules out. Lowering the default latency was tested and did not change the score.
