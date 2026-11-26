import { connectWallet, openReview } from '../support/checkout'
import { addToCart, expect, login, mockControl, test, waitForRealtime } from '../support/fixtures'

test.describe('tempo real com Socket.IO', () => {
  test('preço muda durante o checkout e a cotação desatualizada é bloqueada @mobile', async ({ page }) => {
    await login(page)
    await addToCart(page, 'emerald-ape-042')
    await waitForRealtime(page)
    const dialog = await openReview(page)
    await connectWallet(page)

    await mockControl(page, '/nfts/emerald-ape-042', { price: '1.50' })

    await expect(page.getByText('O preço de Emerald Ape #042 mudou de 1.19 ETH para 1.50 ETH. O resumo do carrinho foi atualizado.')).toBeVisible()
    await expect(dialog.getByText(/O preço ou a disponibilidade de um item mudou/)).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Enviar pedido' })).toBeDisabled()

    await dialog.getByRole('button', { name: 'Atualizar cotação' }).click()
    await expect(dialog.getByText('1.516 ETH')).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Enviar pedido' })).toBeEnabled()
  })

  test('servidor recusa cotação antiga quando o preço muda no envio', async ({ page }) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('e2e:scenario-set')) {
        localStorage.setItem('kurio:mock-config', JSON.stringify({ scenario: 'checkout-price-change', consumed: [] }))
        sessionStorage.setItem('e2e:scenario-set', '1')
      }
    })
    await login(page)
    await addToCart(page, 'emerald-ape-042')
    const dialog = await openReview(page)
    await connectWallet(page)
    await dialog.getByRole('button', { name: 'Enviar pedido' }).click()
    await expect(dialog.getByText('Os valores mudaram desde a revisão. Confira o novo resumo e confirme novamente.')).toBeVisible()
    await expect(dialog.getByText('1.309 ETH').first()).toBeVisible()
    await dialog.getByRole('button', { name: 'Enviar pedido' }).click()
    await expect(page).toHaveURL(/\/orders\/ord_/)
  })

  test('edição esgota no carrinho e o resumo informa', async ({ page }) => {
    await addToCart(page, 'emerald-ape-042')
    await waitForRealtime(page)
    await mockControl(page, '/nfts/emerald-ape-042', { editionId: '1-50', available: 0 })
    await expect(page.getByText('A disponibilidade de Emerald Ape #042 mudou. Confira as quantidades no carrinho.')).toBeVisible()
    await expect(page.getByText('Esta edição esgotou. Remova o item para continuar.').first()).toBeVisible()
    await expect(page.getByText('Remova os itens esgotados para finalizar a compra.')).toBeVisible()
  })

  test('eventos duplicados ou antigos não regridem o estado', async ({ page }) => {
    await page.goto('/nft/emerald-ape-042')
    await waitForRealtime(page)
    const price = page.locator('p').filter({ hasText: /^\d+\.\d+ ETH$/ }).first()

    await mockControl(page, '/nfts/emerald-ape-042', { price: '2.00' })
    await expect(price).toHaveText('2.00 ETH')
    await mockControl(page, '/nfts/emerald-ape-042', { price: '2.50' })
    await expect(price).toHaveText('2.50 ETH')

    await mockControl(page, '/events/duplicate')
    await mockControl(page, '/events/stale')
    await page.waitForTimeout(500)
    await expect(price).toHaveText('2.50 ETH')
  })

  test('desconexão com pedido pendente retoma o mesmo pedido após reconectar e recarregar', async ({ page }) => {
    await page.clock.install()
    await login(page)
    await addToCart(page, 'golden-signal-160')
    const dialog = await openReview(page)
    await connectWallet(page)
    await dialog.getByRole('button', { name: 'Enviar pedido' }).click()
    await expect(page.getByRole('heading', { name: 'Aguardando confirmação da rede' })).toBeVisible()
    const orderUrl = page.url()

    await mockControl(page, '/realtime/drop', { durationMs: 2000 })
    await page.reload()
    await expect(page).toHaveURL(orderUrl)
    await expect(page.getByRole('heading', { name: 'Aguardando confirmação da rede' })).toBeVisible()

    await page.goto('/checkout')
    await expect(page).toHaveURL(orderUrl)

    await page.clock.runFor(10_000)
    await expect(page.getByRole('dialog', { name: 'Pedido confirmado' })).toBeVisible({ timeout: 15_000 })
    const orders = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('kurio:mock-db') ?? '{}').orders ?? {}).length)
    expect(orders).toBe(1)
  })
})
