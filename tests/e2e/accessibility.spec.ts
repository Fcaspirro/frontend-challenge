import { expect, test } from '../support/fixtures'

test.describe('acessibilidade', () => {
  test('navegação por teclado com foco visível e link de pular conteúdo', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
    await expect(skip).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#conteudo')).toBeFocused()

    await page.keyboard.press('Tab')
    const focused = page.locator(':focus')
    await expect(focused).toBeVisible()
    const indicator = await focused.evaluate((element) => {
      const style = getComputedStyle(element)
      return { outline: style.outlineStyle, ring: style.boxShadow }
    })
    expect(indicator.outline !== 'none' || indicator.ring !== 'none').toBe(true)
  })

  test('diálogo prende o foco e devolve ao gatilho ao fechar', async ({ page }) => {
    await page.goto('/')
    const trigger = page.getByRole('button', { name: 'Buscar NFTs' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Buscar no mercado' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('searchbox', { name: 'Termo de busca' })).toBeFocused()

    for (let index = 0; index < 5; index += 1) await page.keyboard.press('Tab')
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('erros de formulário ficam associados aos campos', async ({ page }) => {
    await page.goto('/login')
    const form = page.getByRole('form', { name: 'Entrar na Kurio' })
    await form.getByRole('button', { name: 'Entrar' }).click()
    const email = form.getByRole('textbox', { name: 'E-mail' })
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveAccessibleDescription('Digite seu e-mail')
  })

  test('não há rolagem horizontal em 390, 768 e 1440 pixels', async ({ page }) => {
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const path of ['/', '/nft/emerald-ape-042', '/cart', '/login']) {
        await page.goto(path)
        await page.waitForLoadState('networkidle')
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        expect(overflow, `${path} em ${width}px`).toBeLessThanOrEqual(0)
      }
    }
  })
})
