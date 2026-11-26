import { expect, setScenario, test, useScenario } from '../support/fixtures'

test.describe('carregamento e falhas', () => {
  test('skeletons aparecem com rede lenta e respeitam movimento reduzido @mobile', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await useScenario(page, 'slow')
    await page.goto('/market')
    const skeleton = page.getByRole('status', { name: 'Carregando NFTs' })
    await expect(skeleton).toBeVisible()
    const animation = await skeleton.locator('[data-slot="skeleton"]').first().evaluate((element) => getComputedStyle(element).animationName)
    expect(animation).toBe('none')
    await expect(page.getByRole('article').first()).toBeVisible({ timeout: 15_000 })

    await page.goto('/nft/emerald-ape-042')
    await expect(page.getByRole('status', { name: 'Carregando detalhes do NFT' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Emerald Ape #042' })).toBeVisible({ timeout: 15_000 })
  })

  test('falha do catálogo mostra erro e recupera na nova tentativa', async ({ page }) => {
    await useScenario(page, 'catalog-error')
    await page.goto('/market')
    await expect(page.getByText('Não foi possível carregar o catálogo')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('O catálogo está temporariamente indisponível.')).toBeVisible()

    await setScenario(page, 'default')
    await page.getByRole('button', { name: 'Tentar novamente' }).click()
    await expect(page.getByRole('article')).toHaveCount(9)
  })

  test('sem conexão informa o usuário', async ({ page }) => {
    await useScenario(page, 'offline')
    await page.goto('/nft/emerald-ape-042')
    await expect(page.getByText('Não foi possível conectar. Verifique sua internet e tente novamente.')).toBeVisible({ timeout: 15_000 })
  })
})
