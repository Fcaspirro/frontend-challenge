# Architecture

## Overview

```
Routes and components
        │ feature hooks
        ▼
TanStack Query ── typed keys (src/api/query-keys.ts)
        │
        ▼
Axios (src/api/http.ts) ── every response validated with Zod
        │ HTTP /api/v1/*
        ▼
MSW in the browser (src/mocks) ── mock database in localStorage
        ▲
        │ WebSocket using the Socket.IO protocol
socket.io-client (src/features/realtime)
```

| Layer | Responsibility |
| --- | --- |
| `src/api` | Zod contracts shared by UI and mocks, Axios client, `ApiError`, query keys |
| `src/features` | Data hooks and components per domain. No component knows Axios, no hook knows mock data |
| `src/mocks` | The simulated server. Handlers, business rules, fixtures, scenarios and Socket.IO |
| `src/routes` | File routes. Loaders prefetch without awaiting so skeletons render immediately |

## REST contracts

All paths start with `/api/v1`. Errors always use this shape.

```json
{ "error": { "code": "AVAILABILITY_CONFLICT", "message": "User facing text", "fields": {}, "details": {} } }
```

| Endpoint | Auth | Success | Errors |
| --- | --- | --- | --- |
| `POST /auth/register` | guest | 201 `Session` | 422, 409 `EMAIL_TAKEN`, 409 `USERNAME_TAKEN` |
| `POST /auth/login` | guest | 200 `Session` | 422, 401 `INVALID_CREDENTIALS` |
| `GET /auth/session` | user | 200 `{ user, expiresAt }` | 401 `UNAUTHENTICATED`, 401 `SESSION_EXPIRED` |
| `POST /auth/logout` | user | 204 | |
| `GET /nfts` | none | 200 `CatalogPage` | 422, 503 |
| `GET /nfts/featured` | none | 200 `Featured` | 503 |
| `GET /nfts/:id` | none | 200 `NftDetail` | 404, 503 |
| `GET /nfts/:id/related` | none | 200 `{ items }` | 404 |
| `GET`, `PUT`, `DELETE /favorites/:nftId` | user | 200 `{ items }` | 401, 404, 500 |
| `GET /cart` | guest or user | 200 `Cart` | 400 |
| `POST /cart/items` | guest or user | 200 `Cart` | 404, 409 `EDITION_UNAVAILABLE`, 409 `AVAILABILITY_CONFLICT` |
| `PATCH`, `DELETE /cart/items/:lineId` | guest or user | 200 `Cart` | 404, 409 |
| `PUT`, `DELETE /cart/coupon` | guest or user | 200 `Cart` | 422 `COUPON_INVALID`, 422 `COUPON_EXPIRED` |
| `POST /quotes` | user | 201 `Quote` | 422, 409 `AVAILABILITY_CONFLICT` |
| `POST /orders` with `Idempotency-Key` | user | 201 new or 200 replayed `Order` | 409 `QUOTE_OUTDATED`, 409 `IDEMPOTENCY_CONFLICT`, 409 `AVAILABILITY_CONFLICT`, 422 |
| `GET /orders/:id` | user | 200 `Order` | 403 `FORBIDDEN`, 404 |
| `GET`, `PATCH /profile` | user | 200 `Profile` | 422, 409 |
| `PUT`, `DELETE /profile/avatar` | user | 200 `Profile` | 422 |
| `PUT /profile/password` | user | 204 | 422 `INVALID_CURRENT_PASSWORD` |
| `GET`, `POST /wallets`, `PUT /wallets/:id` | user | 200 or 201 | 422, 404, 409 `SLOT_TAKEN` |
| `POST`, `DELETE /wallets/:id/connection` | user | 200 `WalletConnection` | 403 `WALLET_REJECTED`, 404 |

Guests are identified by `X-Guest-Id`. Sessions use `Authorization: Bearer`. Simulation controls live outside the API under `/__mock/*` and are used only by the scenario panel and tests.

## Real time events

| Event | Direction | Payload |
| --- | --- | --- |
| `session.subscribe` | client to server | `{ token }` |
| `session.subscribed` | server to client | Subscription confirmed, the client reconciles here |
| `nft.updated` | server to everyone | `{ id, type, resource, version, occurredAt, data: { price, previousPrice, available, editions } }` |
| `order.updated` | server to the owner | `{ id, type, resource, version, occurredAt, userId, data: { status, transaction, declineReason } }` |

**Client guarantees**

* **Duplicates.** The `EventGate` drops repeated event ids.
* **Stale events.** The gate tracks the latest version per resource, and cache updaters only apply newer versions. Order and detail queries use a `structuralSharing` that keeps the newest version, so a late REST response cannot regress state either.
* **Isolation.** The server sends `order.updated` only to the owner's connection and the client checks `userId` again. Switching users reconnects the socket.
* **Reconciliation.** The first subscription refetches pending orders. Every reconnection invalidates the catalog and all active private data.
* **Lifecycle.** Listeners are added and removed in the same effect of `RealtimeProvider`, and the socket disconnects on unmount.

**Mock transport limitations**

* `@mswjs/socket.io-binding` supports the default namespace and text events only, without acknowledgements, hence the explicit `session.subscribed` event.
* The binding advertises a 25s ping interval but never pings. The mock server sends an Engine.IO ping every 20s.
* MSW strips the `/socket.io/` prefix before matching, so the link uses the origin only.
* `engine.io-client` captures the global `WebSocket` at module load. A `LateBoundWebSocket` transport resolves it at connect time, which lets the app and MSW load in parallel.
* The server lives inside the tab. Tabs share only the `localStorage` database.

## Session

* The token lives in `localStorage` and the session is the `['session']` query, recovered after refresh with `GET /auth/session`.
* Private routes sit under `/_authenticated`, whose `beforeLoad` redirects to `/login?redirect=...`.
* Any 401 on an authenticated request goes through the Axios interceptor to `src/app/session-guard.ts`, which ends the session, clears private cache and sends private pages to login with `reason=expired`.
* The checkout draft is stored per user in `sessionStorage` and restored after login.
* Mock sessions expire after 30 minutes. Passwords are stored as salted SHA-256 hashes.

## Cart

* The cart belongs to `user:<id>` or `guest:<id>` on the server. Guest items merge into the user cart on login.
* Each line remembers the last price and quantity the user saw and returns a `notice` when they change. The notice clears after a new quote or a line update.
* Totals always come from the API. After a confirmed order only the purchased quantities are removed.

## Checkout and idempotency

1. The form validates the layout fields and opens the review.
2. The review requests a quote. If the cart changes meanwhile, submitting is blocked until the quote is refreshed.
3. The wallet must be connected. Rejection and disconnection are simulated by the API.
4. A checkout attempt `{ userId, quoteId, idempotencyKey, orderId }` is persisted, and the same quote always reuses the same key.
5. The submit button is disabled while sending. Timeouts and transient failures retry up to 3 times with the same key.
6. The server replays the order for the same key and content and returns a conflict for different content.
7. A stale quote returns `QUOTE_OUTDATED` with a fresh quote that requires confirmation again.
8. Orders settle after 3s through `order.updated`. Confirmed and declined are terminal.
9. Opening checkout with a pending attempt redirects to that order.

## Caching

| Data | Key | staleTime | Notes |
| --- | --- | --- | --- |
| Session | `['session']` | infinite | Changed by login, logout, sign up and profile |
| Catalog | `['nfts', 'list', query]` | 30s | `keepPreviousData` and `AbortSignal` cancellation |
| Featured | `['nfts', 'featured']` | 5min | |
| Detail | `['nfts', 'detail', id]` | 30s | Keeps the newest version |
| Cart | `['private', scope, 'cart']` | 0 | Mutations write the response into the cache |
| Favorites | `['private', scope, 'favorites']` | 30s | Optimistic update with rollback |
| Order | `['private', scope, 'orders', id]` | 30s | Polls every 8s while pending, or 4s when real time is down |

* **Retries.** Queries retry twice on network errors, timeouts and 5xx only. Mutations never retry, except idempotent order creation.
* **Invalidation.** Cart and profile mutations replace data with the response. Favorites invalidate on settle. Events patch lists and details in place and invalidate the cart when one of its items changes.
* **Isolation.** Private data lives under `['private', scope]` and is removed on login, logout and expiration.

## Mocks

* The database is created from fixtures and persisted in `localStorage`. Reset rebuilds it from scratch.
* Every REST call goes through `withNetwork`, which applies latency, offline mode, first attempt failures and order settlement.
* Variable latency is derived from the URL, so the same request always takes the same time.
* Control routes use the same services that change data and emit events, so REST and real time never disagree.

## Testing

* Each test runs in a fresh browser context, so the mock database always starts from the seed.
* Scenarios are applied before page load with `addInitScript`.
* Time sensitive flows use `page.clock`. Events go through the app's real Socket.IO connection.
* Visual baselines are platform specific. Run `npm run test:e2e:update` once on a new operating system.

## UX decisions and Figma deviations

| Topic | Decision |
| --- | --- |
| Login and sign up | Dialog over the home page on desktop, full screen on mobile, matching both frames |
| Receipt | Dialog over the order page. Pending and declined states follow the same visual language |
| Order review | New dialog, required to review the quote and connect the wallet |
| Mobile checkout | Collector fields are kept and stacked because the brief requires validating them |
| Wallet options | Show the user's registered wallets instead of three fixed brands. Address and type are read only |
| Market | Dedicated `/market` route reusing the home catalog |
| Out of scope items | Creators, Learn, blog, help, newsletter, social login and some account items show a "not available yet" notice without faking success |
| Icons | `lucide-react` replaces `react-iconly`, which ships about 700 KB in a single module. Brand icons use the Figma SVG exports |
| Images | The four Figma artworks, recompressed to WebP. Three of them were exported at 250px and look upscaled on the detail page |
| Contrast | Description text lightened from `#8A745C` to `#C98B55` and `#B8A48B` to pass 4.5:1 |
| Mobile grid | Keeps the staggered right column from Figma |
| Tabs and chips | Buttons with `aria-pressed`, since they filter the same list |

## Known limitations

* Mobile Lighthouse performance (80 on home, 85 on detail) is below the 90 target because the API runs in the browser through MSW in the demo build. Desktop scores 100. See [lighthouse/README.md](./lighthouse/README.md).
* `vite.config.ts` resolves `tldts`, a dependency of MSW's cookie store, to a small helper. The mocks never use cookies, and this keeps the public suffix list out of the bundle.
* The mock server runs per tab. There is no cross tab sync beyond `localStorage`.
* Explorer links point to real explorers with simulated hashes, which the receipt states clearly.
