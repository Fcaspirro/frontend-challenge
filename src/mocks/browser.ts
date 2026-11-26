import { setupWorker } from 'msw/browser'
import { loadMockConfig } from './config'
import { initDatabase } from './db/database'
import { handlers } from './handlers'
import { resumePendingSettlements } from './services/orders'

export async function startMockServer() {
  loadMockConfig()
  await initDatabase()

  const worker = setupWorker(...handlers)
  await worker.start({
    quiet: true,
    onUnhandledRequest: 'bypass',
    serviceWorker: { url: '/mockServiceWorker.js' },
  })

  resumePendingSettlements()
}
