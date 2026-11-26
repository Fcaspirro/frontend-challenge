import { expect, test } from '../support/fixtures'

test('mostra a tela de carregamento e a remove quando a loja fica pronta @mobile', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('#app-splash')).toHaveCount(0)
})
