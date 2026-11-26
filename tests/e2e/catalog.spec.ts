import { expect, test, useScenario } from '../support/fixtures'

test.describe('catálogo', () => {
  test('busca, filtros combinados, ordenação, paginação e histórico @mobile', async ({ page, isMobile }) => {
    await page.goto('/market')
    const results = page.getByRole('list').filter({ has: page.getByRole('article') }).first()
    await expect(results.getByRole('article')).toHaveCount(9)

    if (isMobile) {
      await page.getByRole('searchbox', { name: 'Buscar NFTs' }).fill('golden')
      await expect(page).toHaveURL(/q=golden/)
      await expect(results.getByRole('article')).toHaveCount(9)
      await page.getByRole('button', { name: 'Abrir filtros e ordenação' }).click()
      await page.getByRole('dialog').getByRole('button', { name: /^Música/ }).click()
      await expect(page).toHaveURL(/category=/)
      await page.keyboard.press('Escape')
      await expect(results.getByRole('article')).toHaveCount(3)
      await page.reload()
      await expect(page.getByRole('searchbox', { name: 'Buscar NFTs' })).toHaveValue('golden')
      await expect(results.getByRole('article')).toHaveCount(3)
      return
    }

    await page.getByRole('button', { name: 'Próxima página' }).click()
    await expect(page).toHaveURL(/page=2/)
    await expect(page.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page')

    const filters = page.getByRole('complementary', { name: 'Filtros do catálogo' })
    await filters.getByRole('button', { name: /^Música/ }).click()
    await expect(page).not.toHaveURL(/page=2/)
    await filters.getByRole('button', { name: /^Ethereum/ }).click()
    await expect(results.getByRole('article')).toHaveCount(2)
    await expect(results.getByRole('heading', { name: 'Golden Signal #160' })).toBeVisible()

    await page.getByRole('combobox', { name: 'Ordenar por:' }).click()
    await page.getByRole('option', { name: 'Maior preço' }).click()
    await expect(page).toHaveURL(/sort=price-desc/)
    await expect(results.getByRole('heading').first()).toHaveText('Plum Voyager #271')

    await page.goBack()
    await expect(page).not.toHaveURL(/sort=/)
    await page.goBack()
    await expect(page).not.toHaveURL(/chain=/)
    await expect(results.getByRole('article')).toHaveCount(5)

    await page.reload()
    await expect(filters.getByRole('button', { name: /^Música/ })).toHaveAttribute('aria-pressed', 'true')
    await expect(results.getByRole('article')).toHaveCount(5)
  })

  test('mostra estado vazio e permite limpar a busca', async ({ page }) => {
    await page.goto('/market?q=%22inexistente%22')
    await expect(page.getByText('Nenhum NFT encontrado')).toBeVisible()
    await page.getByRole('button', { name: 'Limpar busca e filtros' }).click()
    await expect(page.getByRole('article')).toHaveCount(9)
  })

  test('cenário de catálogo vazio', async ({ page }) => {
    await useScenario(page, 'empty-catalog')
    await page.goto('/market')
    await expect(page.getByText('Nenhum NFT encontrado')).toBeVisible()
  })

  test('respostas fora de ordem não sobrescrevem a busca mais recente', async ({ page }) => {
    await useScenario(page, 'variable-latency')
    await page.goto('/market')
    await expect(page.getByRole('article').first()).toBeVisible()
    const filters = page.getByRole('complementary', { name: 'Filtros do catálogo' })
    await filters.getByRole('button', { name: /^Fotografia/ }).click()
    await filters.getByRole('button', { name: /^Fotografia/ }).click()
    await filters.getByRole('button', { name: /^Jogos/ }).click()
    await expect(page).toHaveURL(/games/)
    await expect(page.getByRole('heading', { name: 'Forest Pilot #077' })).toBeVisible()
    await expect(page.getByRole('article')).toHaveCount(3)
    await page.waitForTimeout(2500)
    await expect(page.getByRole('article')).toHaveCount(3)
  })
})
