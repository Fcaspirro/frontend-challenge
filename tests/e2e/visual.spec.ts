import { addToCart, expect, login, test } from '../support/fixtures'

test.describe('regressão visual @mobile', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('início', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Catálogo de NFTs' }).getByRole('article')).toHaveCount(9)
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveScreenshot('inicio.png', { fullPage: true, mask: [page.getByRole('button', { name: 'Cenários de teste' })] })
  })

  test('detalhe', async ({ page }) => {
    await page.goto('/nft/emerald-ape-042')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveScreenshot('detalhe.png', { fullPage: true, mask: [page.getByRole('button', { name: 'Cenários de teste' })] })
  })

  test('carrinho', async ({ page }) => {
    await addToCart(page, 'emerald-ape-042', 2)
    await page.getByRole('button', { name: 'Fechar' }).or(page.locator('[data-sonner-toast] button')).first().click().catch(() => undefined)
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveScreenshot('carrinho.png', {
      fullPage: true,
      mask: [page.getByRole('button', { name: 'Cenários de teste' }), page.locator('[data-sonner-toaster]')],
    })
  })

  test('pagamento', async ({ page }) => {
    await login(page)
    await addToCart(page, 'emerald-ape-042', 2)
    await page.goto('/checkout')
    await expect(page.getByRole('heading', { name: 'Perfil do colecionador' })).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveScreenshot('pagamento.png', {
      fullPage: true,
      mask: [page.getByRole('button', { name: 'Cenários de teste' }), page.locator('[data-sonner-toaster]')],
    })
  })
})
