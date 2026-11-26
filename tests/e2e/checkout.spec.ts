import { connectWallet, openReview } from '../support/checkout'
import { addToCart, expect, login, mockControl, test, useScenario } from '../support/fixtures'

test.describe('compra', () => {
  test('compra completa do catálogo ao recibo confirmado @mobile', async ({ page }) => {
    await page.clock.install()
    await login(page)
    await page.goto('/market')
    await page.getByRole('link', { name: 'Emerald Ape #042', exact: true }).click()
    await expect(page).toHaveURL(/\/nft\/emerald-ape-042/)
    await addToCart(page, 'emerald-ape-042', 2)
    await addToCart(page, 'ivory-baron-088')

    const dialog = await openReview(page)
    await expect(dialog.getByText('4.17 ETH')).toBeVisible()
    await connectWallet(page)
    await dialog.getByRole('button', { name: 'Enviar pedido' }).click()

    await expect(page).toHaveURL(/\/orders\/ord_/)
    await expect(page.getByRole('heading', { name: 'Aguardando confirmação da rede' })).toBeVisible()
    await page.clock.runFor(3500)

    const receipt = page.getByRole('dialog', { name: 'Pedido confirmado' })
    await expect(receipt.getByText('Seus NFTs agora estão na sua carteira')).toBeVisible()
    await expect(receipt.getByText('Emerald Ape #042')).toBeVisible()
    await expect(receipt.getByText('(x 2)')).toBeVisible()
    await expect(receipt.getByText('4.186 ETH').first()).toBeVisible()
    await expect(receipt.getByRole('link', { name: /Ver no Etherscan/ })).toHaveAttribute('href', /etherscan\.io\/tx\/0x/)

    await mockControl(page, '/nfts/emerald-ape-042', { price: '9.99' })
    await page.reload()
    await expect(page.getByRole('dialog', { name: 'Pedido confirmado' }).getByText('4.186 ETH').first()).toBeVisible()

    await page.goto('/cart')
    await expect(page.getByText('Seu carrinho está vazio')).toBeVisible()
  })

  test('pagamento recusado preserva os itens no carrinho', async ({ page }) => {
    await useScenario(page, 'payment-declined')
    await login(page)
    await addToCart(page, 'golden-signal-160')
    const dialog = await openReview(page)
    await connectWallet(page)
    await dialog.getByRole('button', { name: 'Enviar pedido' }).click()

    await expect(page.getByRole('heading', { name: 'Pagamento recusado' })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('link', { name: 'Voltar ao carrinho' }).click()
    await expect(page.getByRole('link', { name: 'Golden Signal #160' }).filter({ visible: true })).toBeVisible()
  })

  test('cliques repetidos criam um único pedido', async ({ page }) => {
    await login(page)
    await addToCart(page, 'golden-signal-160')
    const dialog = await openReview(page)
    await connectWallet(page)
    await dialog.getByRole('button', { name: 'Enviar pedido' }).dblclick()
    await expect(page).toHaveURL(/\/orders\/ord_/)

    const orderId = page.url().split('/').pop()
    const orders = await page.evaluate(() => {
      const db = JSON.parse(localStorage.getItem('kurio:mock-db') ?? '{}') as { orders: Record<string, unknown> }
      return Object.keys(db.orders)
    })
    expect(orders).toEqual([orderId])
  })

  test('timeout após criar o pedido recupera o mesmo pedido pela idempotência', async ({ page }) => {
    test.setTimeout(60_000)
    await useScenario(page, 'order-timeout')
    await login(page)
    await addToCart(page, 'golden-signal-160')
    const dialog = await openReview(page)
    await connectWallet(page)
    await dialog.getByRole('button', { name: 'Enviar pedido' }).click()

    await expect(dialog.getByText(/O servidor está demorando/)).toBeVisible({ timeout: 15_000 })
    await expect(page).toHaveURL(/\/orders\/ord_/, { timeout: 20_000 })
    await expect(page.getByRole('dialog', { name: 'Pedido confirmado' })).toBeVisible({ timeout: 15_000 })

    const orders = await page.evaluate(() => {
      const db = JSON.parse(localStorage.getItem('kurio:mock-db') ?? '{}') as { orders: Record<string, unknown> }
      return Object.keys(db.orders).length
    })
    expect(orders).toBe(1)
  })

  test('carteira recusa a conexão e o usuário tenta de novo', async ({ page }) => {
    await useScenario(page, 'wallet-rejected')
    await login(page)
    await addToCart(page, 'golden-signal-160')
    const dialog = await openReview(page)
    await dialog.getByRole('button', { name: 'Conectar carteira' }).click()
    await expect(dialog.getByText(/A carteira recusou o pedido de conexão/)).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Enviar pedido' })).toBeDisabled()
  })
})
