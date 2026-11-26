import { ANA, BRUNO, DEMO_PASSWORD, expect, login, mockControl, test } from '../support/fixtures'

test.describe('conta e sessão', () => {
  test('cadastro valida campos, trata conflito e entra na conta', async ({ page }) => {
    await page.goto('/signup')
    const form = page.getByRole('form', { name: 'Criar conta na Kurio' })
    await form.getByRole('button', { name: 'Criar conta' }).click()
    await expect(form.getByText('Use pelo menos 3 caracteres')).toBeVisible()
    await expect(form.getByText('Digite seu e-mail')).toBeVisible()

    await form.getByRole('textbox', { name: 'Nome de usuário' }).fill('nova.colecao')
    await form.getByRole('textbox', { name: 'E-mail' }).fill(ANA.email)
    await form.getByLabel('Senha', { exact: true }).fill('Segura123')
    await form.getByLabel('Confirmar senha').fill('Segura124')
    await form.getByRole('button', { name: 'Criar conta' }).click()
    await expect(form.getByText('As senhas não conferem')).toBeVisible()

    await form.getByLabel('Confirmar senha').fill('Segura123')
    await form.getByRole('button', { name: 'Criar conta' }).click()
    await expect(form.getByText('Este e-mail já está cadastrado')).toBeVisible()
    await expect(form.getByRole('textbox', { name: 'E-mail' })).toHaveAttribute('aria-invalid', 'true')

    await form.getByRole('textbox', { name: 'E-mail' }).fill('nova@kurio.dev')
    await form.getByRole('button', { name: 'Criar conta' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('link', { name: /Minha conta, nova.colecao/ })).toBeVisible()

    await page.reload()
    await expect(page.getByRole('link', { name: /Minha conta, nova.colecao/ })).toBeVisible()
  })

  test('login com credenciais inválidas e retorno ao fluxo anterior @mobile', async ({ page }) => {
    await page.goto('/login?redirect=%2Fcart')
    const form = page.getByRole('form', { name: 'Entrar na Kurio' })
    await form.getByRole('textbox', { name: 'E-mail' }).fill(ANA.email)
    await form.getByLabel('Senha', { exact: true }).fill('errada123')
    await form.getByRole('button', { name: 'Entrar' }).click()
    await expect(form.getByRole('alert')).toHaveText('E-mail ou senha incorretos.')

    await form.getByLabel('Senha', { exact: true }).fill(DEMO_PASSWORD)
    await form.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/cart$/)
  })

  test('rota privada redireciona para login e volta depois', async ({ page }) => {
    await page.goto('/account/profile')
    await expect(page).toHaveURL(/\/login\?redirect=/)
    const form = page.getByRole('form', { name: 'Entrar na Kurio' })
    await form.getByRole('textbox', { name: 'E-mail' }).fill(ANA.email)
    await form.getByLabel('Senha', { exact: true }).fill(DEMO_PASSWORD)
    await form.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/account\/profile$/)
    await expect(page.getByRole('textbox', { name: 'Nome de exibição' })).toHaveValue(ANA.name)
  })

  test('sessão expira pelo relógio e o usuário retoma de onde parou', async ({ page }) => {
    await page.clock.install()
    await login(page)
    await page.goto('/account/wallets')
    await expect(page.getByRole('heading', { name: 'Carteira principal' })).toBeVisible()

    await page.clock.fastForward('31:00')
    await page.getByRole('link', { name: 'Dados do perfil' }).click()
    await expect(page).toHaveURL(/\/login\?redirect=.*reason=expired/)
    await expect(page.getByText('Sua sessão expirou. Entre novamente para continuar de onde parou.').first()).toBeVisible()

    const form = page.getByRole('form', { name: 'Entrar na Kurio' })
    await form.getByRole('textbox', { name: 'E-mail' }).fill(ANA.email)
    await form.getByLabel('Senha', { exact: true }).fill(DEMO_PASSWORD)
    await form.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/account\/profile$/)
  })

  test('logout e troca de usuário não vazam dados privados', async ({ page }) => {
    await login(page)
    await page.goto('/account/favorites')
    await expect(page.getByRole('heading', { name: 'Emerald Ape #042' })).toBeVisible()

    await page.getByRole('button', { name: 'Sair' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('link', { name: 'Entrar' })).toBeVisible()

    await login(page, BRUNO.email)
    await page.goto('/account/favorites')
    await expect(page.getByText('Nenhum favorito ainda')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Emerald Ape #042' })).toHaveCount(0)
    await expect(page.getByRole('textbox', { name: 'Nome de exibição' })).toHaveCount(0)

    const state = (await mockControl(page, '/state')) as { realtimeSubscribers: number }
    expect(state.realtimeSubscribers).toBeGreaterThan(0)
  })
})
