import { expect, test as base, type Page } from '@playwright/test'

export const DEMO_PASSWORD = 'Kurio@2026'
export const ANA = { email: 'ana@kurio.dev', name: 'Ana Ribeiro' }
export const BRUNO = { email: 'bruno@kurio.dev', name: 'Bruno Costa' }

export type ScenarioId =
  | 'default'
  | 'slow'
  | 'variable-latency'
  | 'empty-catalog'
  | 'offline'
  | 'catalog-error'
  | 'flaky'
  | 'favorites-failure'
  | 'checkout-price-change'
  | 'checkout-sold-out'
  | 'order-timeout'
  | 'payment-declined'
  | 'wallet-rejected'

export async function useScenario(page: Page, scenario: ScenarioId) {
  await page.addInitScript((id) => {
    if (!sessionStorage.getItem('e2e:scenario-set')) {
      localStorage.setItem('kurio:mock-config', JSON.stringify({ scenario: id, consumed: [] }))
      sessionStorage.setItem('e2e:scenario-set', '1')
    }
  }, scenario)
}

export async function mockControl(page: Page, path: string, body?: unknown) {
  return page.evaluate(
    async ({ endpoint, payload }) => {
      while (!navigator.serviceWorker.controller) await new Promise((resolve) => setTimeout(resolve, 50))
      const response = await fetch(`/__mock${endpoint}`, {
        method: payload === undefined && endpoint === '/state' ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload === undefined ? undefined : JSON.stringify(payload),
      })
      return response.status === 204 ? null : response.json()
    },
    { endpoint: path, payload: body },
  )
}

export async function setScenario(page: Page, scenario: ScenarioId) {
  await page.evaluate(async (id) => {
    await fetch('/__mock/scenario', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario: id }),
    })
  }, scenario)
}

export async function waitForRealtime(page: Page) {
  await expect
    .poll(async () => ((await mockControl(page, '/state')) as { realtimeSubscribers: number }).realtimeSubscribers)
    .toBeGreaterThan(0)
}

export async function login(page: Page, email = ANA.email, password = DEMO_PASSWORD) {
  await page.goto('/login')
  const form = page.getByRole('form', { name: 'Entrar na Kurio' })
  await form.getByRole('textbox', { name: 'E-mail' }).fill(email)
  await form.getByLabel('Senha', { exact: true }).fill(password)
  await form.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).not.toHaveURL(/\/login/)
}

export async function addToCart(page: Page, nftId: string, quantity = 1) {
  await page.goto(`/nft/${nftId}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const increase = page.getByRole('button', { name: /^Aumentar quantidade/ }).filter({ visible: true }).first()
  for (let index = 1; index < quantity; index += 1) await increase.click()
  const isMobile = (page.viewportSize()?.width ?? 1440) < 768
  await page.getByRole('button', { name: isMobile ? 'Comprar NFT' : 'COMPRAR', exact: true }).click()
  await expect(page).toHaveURL(/\/cart$/)
}

export const test = base
export { expect }
