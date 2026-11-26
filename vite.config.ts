import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const VENDOR_MODULES =
  /node_modules[\\/](react|react-dom|scheduler|@tanstack|axios|zod|cn|sonner|use-sync-external-store|class-variance-authority|@radix-ui|radix-ui|@floating-ui|aria-hidden|react-remove-scroll|react-remove-scroll-bar|react-style-singleton|use-callback-ref|use-sidecar|tslib|get-nonce|lucide-react)[\\/]/
const SHELL_MODULES = /[\\/]src[\\/](components|lib|api|assets|features)[\\/]/
const LAZY_MODULES =
  /[\\/]src[\\/](components[\\/]form|features[\\/](checkout|account|orders|dev-tools)|features[\\/]auth[\\/]components[\\/](login-form|signup-form|social-login)|features[\\/]realtime[\\/]socket)/

const REGISTRABLE_DOMAIN_MODULE = '\0registrable-domain'

function registrableDomain(): Plugin {
  return {
    name: 'registrable-domain',
    enforce: 'pre',
    resolveId(id) {
      return id === 'tldts' ? REGISTRABLE_DOMAIN_MODULE : null
    },
    load(id) {
      if (id !== REGISTRABLE_DOMAIN_MODULE) return null
      return `export function getDomain(hostname) {
  const labels = String(hostname).toLowerCase().split('.').filter(Boolean)
  if (labels.length < 2 || labels.every((label) => /^\\d+$/.test(label))) return null
  return labels.slice(-2).join('.')
}`
    },
  }
}

function preloadMockServer(): Plugin {
  return {
    name: 'preload-mock-server',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const chunk = Object.values(bundle ?? {}).find(
          (output) => output.type === 'chunk' && output.facadeModuleId?.endsWith('/src/mocks/browser.ts'),
        )
        if (!chunk) return []
        return [{ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `/${chunk.fileName}` }, injectTo: 'head' }]
      },
    },
  }
}

export default defineConfig({
  plugins: [
    registrableDomain(),
    preloadMockServer(),
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: VENDOR_MODULES, priority: 2 },
            { name: 'shell', test: (id) => SHELL_MODULES.test(id) && !LAZY_MODULES.test(id), priority: 1 },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
