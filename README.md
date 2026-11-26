# Kurio · NFT Marketplace

![React](https://img.shields.io/badge/React-19-149eca) ![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6) ![TanStack](https://img.shields.io/badge/TanStack-Router%20%2B%20Query-ff4154) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8) ![MSW](https://img.shields.io/badge/MSW-2-ff6a33) ![Playwright](https://img.shields.io/badge/Playwright-55%20tests-2ead33)

**Live demo:** https://frontend-challenge-nine-tawny.vercel.app  
**Repository:** https://github.com/Fcaspirro/frontend-challenge

### Context

Frontend challenge solution. An NFT marketplace built with React and TypeScript from the Figma layout. The whole backend is simulated at the network layer with MSW, including real time over Socket.IO, so the app runs fully in the browser in development, tests and the deployed demo.

### Features

* **Discovery.** Search, combinable filters, sorting and pagination stored in the URL, surviving refresh and history navigation.
* **NFT detail.** Gallery, editions with their own stock, quantity limits, favorites and not found handling.
* **Cart.** Server side cart for guests and users, merged on login, with coupons and API driven totals.
* **Checkout.** Quote review, wallet connection and network selection, idempotent orders, retry after timeout and duplicate click protection.
* **Orders.** Pending, confirmed and declined states over Socket.IO, recovered after refresh or reconnection. Receipts use the order snapshot.
* **Account.** Sign up, login, logout, session recovery, expiration handling, profile, avatar, password and wallets.
* **Real time.** `nft.updated` and `order.updated` with deduplication, versioning, user isolation and REST reconciliation.
* **Precision.** ETH values travel as decimal strings and are computed with `bigint` in wei.
* **Accessibility.** Keyboard navigation, visible focus, focus trapping, labelled errors, live regions and reduced motion support.

### Tests

* **53 Playwright E2E tests** on Chromium desktop (1440px) and mobile (390px), covering the 12 required groups.
* **Visual regression** for home, detail, cart and checkout.
* **18 Vitest unit tests** for ETH math, cart, coupons, quotes, idempotency and event ordering.
* **Lighthouse** with 100 in Accessibility, Best Practices and SEO on every profile, 100 in desktop performance. See [lighthouse/README.md](./lighthouse/README.md).

---

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npx playwright install chromium
npm run dev
```

The app runs at `http://localhost:5173` with mocks enabled.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server with mocks |
| `npm run build` | Type check and production build |
| `npm run preview` | Serve the build at `http://localhost:4173` |
| `npm run typecheck` | Type check only |
| `npm run lint` | Lint with oxlint |
| `npm run test:unit` | Unit tests with Vitest |
| `npm run test:e2e` | Playwright tests (builds and serves automatically) |
| `npm run test:e2e:update` | Regenerate visual baselines |
| `npm run lighthouse` | Lighthouse audit (run `npm run build` first) |

Playwright writes the HTML report to `playwright-report` and failure traces to `test-results`. Open it with `npx playwright show-report`.

## Environment

The `.env` file is committed because it holds no secrets.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_ENABLE_MOCKS` | `true` | Enables MSW and the scenario panel. Must be `true` on Vercel |
| `VITE_API_URL` | empty | REST origin. Empty means same origin under `/api/v1` |
| `VITE_REALTIME_URL` | `wss://realtime.kurio.dev` | Socket.IO endpoint intercepted by MSW |

## Demo accounts

| User | Email | Password | Notes |
| --- | --- | --- | --- |
| Ana Ribeiro | `ana@kurio.dev` | `Kurio@2026` | Has a primary wallet and two favorites |
| Bruno Costa | `bruno@kurio.dev` | `Kurio@2026` | No wallets yet |

Coupons are `KURIO10` (10%), `GENESIS25` (25%) and `MINT2025` (expired).

## Scenarios

The interface is in Brazilian Portuguese, so UI labels below are quoted as they appear on screen.

Pick a scenario from the **Cenários de teste** button, with `?scenario=<id>` in the URL, or with the `useScenario` helper in tests. **Restaurar todos os dados** in the panel resets the mock database, session, guest cart and checkout draft.

| Scenario | Behavior |
| --- | --- |
| `default` | Everything works with 120ms latency |
| `slow` | Every response takes 2.5s |
| `variable-latency` | 150ms to 2.2s per request, responses may arrive out of order |
| `empty-catalog` | Catalog returns no results |
| `offline` | Every request fails with a network error |
| `catalog-error` | Catalog and detail return 503 |
| `flaky` | First call to each endpoint returns 503 |
| `favorites-failure` | Favorite mutations return 500 |
| `checkout-price-change` | Price rises 10% on order submit |
| `checkout-sold-out` | Edition sells out on order submit |
| `order-timeout` | Order is created but the response takes 12s (client timeout is 8s) |
| `payment-declined` | Payment is declined after 3s |
| `wallet-rejected` | Wallet rejects the connection |

## Reproducing failure flows

| Flow | Steps |
| --- | --- |
| Price change during checkout | Log in, add an item, open the order review and use **Subir preço do item em 10%** in the panel |
| Sold out edition | With an item in the cart, use **Esgotar a edição do item** |
| Duplicate or stale events | After a price change, use **Reenviar o último evento** and **Enviar evento antigo**. The UI does not change |
| Disconnection with pending order | Submit an order and use **Derrubar o tempo real por 5s** or reload. The same order resumes |
| Timeout and idempotency | Enable `order-timeout` and complete a purchase |
| Declined payment | Enable `payment-declined` and complete a purchase. Items stay in the cart |
| Session expiration | Open checkout and use **Expirar a sessão**. Log in again to return with the form preserved |
| Failure and retry | Enable `catalog-error`, open the market, switch back to `default` and click **Tentar novamente** |
| Optimistic rollback | Enable `favorites-failure` and favorite an NFT while logged in |

## Deployment

`vercel.json` rewrites every route to `index.html`, so direct access and refresh work, and sets immutable caching for hashed assets. Import the repository on Vercel with the Vite preset.

## Project structure

```
src/
├── api/          Zod contracts, Axios client, errors and query keys
├── app/          QueryClient, router and session guard
├── components/   shadcn/ui, layout, form and shared components
├── features/     auth, catalog, nft, cart, checkout, orders, account, favorites, realtime, home, dev-tools
├── lib/          ETH math, formatting and utilities
├── mocks/        mock database, fixtures, scenarios, REST handlers and Socket.IO server
└── routes/       TanStack Router file routes
tests/            Playwright specs, helpers and visual baselines
lighthouse/       Audit config, runner, reports and analysis
docs/figma/       Exported Figma frames used as reference
```

## Documentation

* [ARCHITECTURE.md](./ARCHITECTURE.md) covers contracts, events, session, cart, caching, reconciliation, UX decisions and Figma deviations.
* [PROGRESS.md](./PROGRESS.md) is the project log with decisions and lessons learned.
* [lighthouse/README.md](./lighthouse/README.md) has the audit results and analysis.
