import { addToCart, ANA, DEMO_PASSWORD, expect, test } from '../support/fixtures'

test.describe('carrinho', () => {
  test('altera quantidades, remove itens e mantém tudo após refresh @mobile', async ({ page }) => {
    await addToCart(page, 'emerald-ape-042', 2)
    await addToCart(page, 'violet-nomad-314')

    await expect(page.getByText('Subtotal')).toBeVisible()
    await expect(page.getByLabel('Carregando resumo de valores')).toHaveCount(0)
    const total = page.locator('dd').filter({ hasText: /ETH$/ }).last()
    await expect(total).toHaveText('3.786 ETH')

    await page.getByRole('button', { name: 'Aumentar quantidade de Violet Nomad #314' }).filter({ visible: true }).click()
    await expect(total).toHaveText('5.176 ETH')

    await page.reload()
    await expect(total).toHaveText('5.176 ETH')

    await page.getByRole('button', { name: /Remover Emerald Ape #042/ }).filter({ visible: true }).click()
    await expect(page.getByText('Emerald Ape #042 foi removido do carrinho.')).toBeVisible()
    await expect(total).toHaveText('2.796 ETH')
  })

  test('cupom inválido, expirado e válido', async ({ page }) => {
    await addToCart(page, 'emerald-ape-042', 2)
    const coupon = page.getByRole('textbox', { name: 'Código promocional' })

    await coupon.fill('NAOEXISTE')
    await page.getByRole('button', { name: 'Aplicar' }).click()
    await expect(page.getByText('Este código promocional não existe.')).toBeVisible()
    await expect(coupon).toHaveAttribute('aria-invalid', 'true')

    await coupon.fill('mint2025')
    await page.getByRole('button', { name: 'Aplicar' }).click()
    await expect(page.getByText('Este código promocional expirou.')).toBeVisible()

    await coupon.fill('kurio10')
    await page.getByRole('button', { name: 'Aplicar' }).click()
    await expect(page.getByText('KURIO10')).toBeVisible()
    await expect(page.getByText('(-) 0.238 ETH')).toBeVisible()
    await expect(page.locator('dd').filter({ hasText: /ETH$/ }).last()).toHaveText('2.158 ETH')

    await page.getByRole('button', { name: 'Remover', exact: true }).click()
    await expect(page.locator('dd').filter({ hasText: /ETH$/ }).last()).toHaveText('2.396 ETH')
  })

  test('itens do visitante são preservados ao entrar na conta', async ({ page }) => {
    await addToCart(page, 'golden-beat-207', 3)
    await page.getByRole('link', { name: 'Conectar e finalizar' }).click()
    await expect(page).toHaveURL(/\/login\?redirect=%2Fcheckout/)

    const form = page.getByRole('form', { name: 'Entrar na Kurio' })
    await form.getByRole('textbox', { name: 'E-mail' }).fill(ANA.email)
    await form.getByLabel('Senha', { exact: true }).fill(DEMO_PASSWORD)
    await form.getByRole('button', { name: 'Entrar' }).click()

    await expect(page).toHaveURL(/\/checkout$/)
    await expect(page.getByRole('complementary', { name: 'Resumo do pedido' }).getByText('Golden Beat #207')).toBeVisible()
    await expect(page.getByText('(x 3)')).toBeVisible()
  })
})
