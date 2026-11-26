import { expect, login, test, useScenario } from '../support/fixtures'

test.describe('favoritos', () => {
  test('visitante é levado ao login ao favoritar', async ({ page }) => {
    await page.goto('/nft/sage-nomad-089')
    await page.getByRole('button', { name: 'Adicionar Sage Nomad #089 aos favoritos' }).filter({ visible: true }).first().click()
    await expect(page).toHaveURL(/\/login\?redirect=%2Fnft%2Fsage-nomad-089/)
  })

  test('favorito persiste para o usuário autenticado', async ({ page }) => {
    await login(page)
    await page.goto('/nft/sage-nomad-089')
    const button = page.getByRole('button', { name: 'Adicionar Sage Nomad #089 aos favoritos' }).filter({ visible: true }).first()
    await button.click()
    await expect(page.getByRole('button', { name: 'Remover Sage Nomad #089 dos favoritos' }).filter({ visible: true }).first()).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('Sage Nomad #089 foi adicionado aos favoritos.')).toBeVisible()

    await page.goto('/account/favorites')
    await expect(page.getByRole('heading', { name: 'Sage Nomad #089' })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Sage Nomad #089' })).toBeVisible()
  })

  test('falha na mutation desfaz a atualização otimista', async ({ page }) => {
    await useScenario(page, 'favorites-failure')
    await login(page)
    await page.goto('/nft/sage-nomad-089')
    await page.getByRole('button', { name: 'Adicionar Sage Nomad #089 aos favoritos' }).filter({ visible: true }).first().click()

    await expect(page.getByRole('button', { name: 'Remover Sage Nomad #089 dos favoritos' }).filter({ visible: true }).first()).toBeVisible()
    await expect(page.getByText(/Não foi possível favoritar/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Adicionar Sage Nomad #089 aos favoritos' }).filter({ visible: true }).first()).toHaveAttribute('aria-pressed', 'false')
  })
})
