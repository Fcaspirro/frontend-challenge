# Project Log

Planning, status, decisions and lessons learned, kept so any session can resume without regressions.

## Roadmap

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Figma study, tokens, assets and best practices | ✅ Done |
| 2 | Vite, TypeScript, Tailwind, shadcn/ui, TanStack Router and Query setup | ✅ Done |
| 3 | Typed REST contracts, mock database, scenarios and Socket.IO over MSW | ✅ Done |
| 4 | Screens and flows for desktop and mobile | ✅ Done |
| 5 | Playwright E2E, visual regression and Lighthouse | ✅ Done |
| 6 | Documentation, cleanup and Vercel deploy | 🟡 Deploy pending |

## Current status

* Palette and corner radii aligned with the Figma frames. Secondary text uses `tan`, labels use `muted-foreground`, borders use `#3f2319`.
* Branded splash screen in `index.html`, removed by `hideSplash` after the first render.
* Lighthouse mobile performance 80 (home) and 85 (detail), desktop 100. Startup chunks grouped and the MSW chunk reduced to 62 KB gzip.
* 55 E2E tests passing on desktop and mobile, 18 unit tests, clean type check and lint.

## Key decisions

| Decision | Reason |
| --- | --- |
| TypeScript 7 with oxlint | Matches the latest official Vite template. typescript-eslint does not support TypeScript above 6.0 yet |
| MSW 2.15 instead of 3.x | `@mswjs/socket.io-binding` 0.2.0 only supports `msw@^2.10.2` |
| `bigint` wei math | Exact ETH arithmetic from decimal strings (`src/lib/eth.ts`) |
| `lucide-react` icons | `react-iconly` cannot be tree shaken and added about 700 KB |
| `['private', scope]` cache keys | Logout and user switch remove every private entry at once |

## Lessons learned

* MSW strips `/socket.io/` before matching, so `ws.link` uses only the origin.
* `engine.io-client` captures the global `WebSocket` at load. The `LateBoundWebSocket` transport fixes it.
* The binding never sends pings. The mock server pings every 20s to keep connections alive.
* An event can arrive before the first REST response of an order. The client reconciles on `session.subscribed`, keeps the newest version with `structuralSharing` and polls while the order is pending.
* Pending order settlement is rescheduled on page load (`resumePendingSettlements`), otherwise orders stayed pending after a refresh.
* `role="status"` on an `h1` removes its heading role. Put the live region on a sibling element.
* `vite preview` does not compress. Lighthouse uses `lighthouse/static-server.mjs` with Brotli to match Vercel.
* Playwright reuses any server already on port 4173. Close old `vite preview` processes before running tests.
* Overriding a base utility with a breakpoint variant (`top-1/3` then `md:top-auto`) is fragile. Scope each side with `max-md:` and `md:` instead.
* Several WebP assets exported from Figma already have rounded corners. Measure radii on the exported frames and set the CSS radius at least as large, otherwise the baked corner shows inside the box.
* Git Bash strips backslashes in Windows paths. Use forward slashes, for example `npm config set cache "D:/npm-cache"`.
* The free Figma MCP plan allows 20 calls per month. Frames and assets were exported manually to `docs/figma`.

## Next steps

1. Push to GitHub and deploy on Vercel.
2. Verify direct route access, refresh and real time on the public URL.
