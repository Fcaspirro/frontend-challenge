import '@fontsource-variable/roboto-mono'
import './styles/globals.css'
import { startTransition, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { env } from './lib/env'

async function enableMocking() {
  if (!env.enableMocks) return
  const { startMockServer } = await import('./mocks/browser')
  await startMockServer()
}

async function bootstrap() {
  const root = document.getElementById('root')
  if (!root) return

  const [{ App }] = await Promise.all([import('./app/app'), enableMocking()])

  const reactRoot = createRoot(root)
  startTransition(() => {
    reactRoot.render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
}

void bootstrap()
