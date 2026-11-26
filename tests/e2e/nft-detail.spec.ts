import { expect, test } from '../support/fixtures'

test.describe('detalhe do NFT', () => {
  test('acesso direto mostra galeria, edições e limite de quantidade @mobile', async ({ page }) => {
    await page.goto('/nft/emerald-ape-042')
    await expect(page.getByRole('heading', { level: 1, name: 'Emerald Ape #042' })).toBeVisible()
    await expect(page).toHaveTitle('Emerald Ape #042 | Kurio')

    await page.getByText('1/10', { exact: true }).click()
    await expect(page.getByText(/3 disponível\(is\) nesta edição/)).toBeVisible()
    const increase = page.getByRole('button', { name: /^Aumentar quantidade/ }).filter({ visible: true }).first()
    await increase.click()
    await increase.click()
    await expect(increase).toBeDisabled()
  })

  test('edição esgotada fica indisponível para compra', async ({ page }) => {
    await page.goto('/nft/jade-monarch-012')
    await page.getByRole('radio', { name: '1/1 (esgotada)' }).check({ force: true })
    await expect(page.getByText('A edição 1/1 está esgotada. Escolha outra edição.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'COMPRAR', exact: true })).toBeDisabled()
  })

  test('NFT inexistente mostra página de não encontrado', async ({ page }) => {
    await page.goto('/nft/nao-existe-999')
    await expect(page.getByRole('heading', { name: 'NFT não encontrado' })).toBeVisible()
    await page.getByRole('link', { name: 'Explorar o mercado' }).click()
    await expect(page).toHaveURL(/\/market/)
  })

  test('rota inexistente mostra 404', async ({ page }) => {
    await page.goto('/qualquer/coisa')
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
  })
})
