import path from 'node:path'
import { BRUNO, DEMO_PASSWORD, expect, login, test } from '../support/fixtures'

const AVATAR = path.resolve('public/images/nfts/golden-beat.webp')

test.describe('perfil e carteiras', () => {
  test('edita perfil, avatar e senha com validações e erros da API', async ({ page }) => {
    await login(page)
    await page.goto('/account/profile')
    const form = page.getByRole('form', { name: 'Perfil do colecionador' })

    await form.getByRole('textbox', { name: 'Nome de usuário' }).fill('brunocosta')
    await form.getByRole('button', { name: 'Salvar' }).click()
    await expect(form.getByText('Este nome de usuário já está em uso')).toBeVisible()

    await form.getByRole('textbox', { name: 'Nome de usuário' }).fill('ana.ribeiro')
    await form.getByRole('textbox', { name: 'Nome de exibição' }).fill('Ana R.')
    await form.getByLabel('Senha atual').fill('errada')
    await form.getByLabel('Nova senha', { exact: true }).fill('NovaSenha1')
    await form.getByLabel('Confirmar nova senha').fill('NovaSenha2')
    await form.getByRole('button', { name: 'Salvar' }).click()
    await expect(form.getByText('As senhas não conferem')).toBeVisible()

    await form.getByLabel('Confirmar nova senha').fill('NovaSenha1')
    await form.getByRole('button', { name: 'Salvar' }).click()
    await expect(form.getByText('A senha atual não confere')).toBeVisible()

    await form.getByLabel('Senha atual').fill(DEMO_PASSWORD)
    await form.getByRole('button', { name: 'Salvar' }).click()
    await expect(page.getByText('Perfil e senha atualizados.')).toBeVisible()

    await page.getByLabel('Escolher imagem do avatar').setInputFiles(AVATAR)
    await expect(page.getByRole('img', { name: 'Avatar de Ana R.' })).toBeVisible()

    await page.reload()
    await expect(form.getByRole('textbox', { name: 'Nome de exibição' })).toHaveValue('Ana R.')
    await expect(page.getByRole('img', { name: 'Avatar de Ana R.' })).toBeVisible()

    await page.getByRole('button', { name: 'Sair' }).click()
    await expect(page.getByRole('link', { name: 'Entrar' })).toBeVisible()
    await login(page, 'ana@kurio.dev', 'NovaSenha1')
  })

  test('cadastra carteira principal e secundária com validação', async ({ page }) => {
    await login(page, BRUNO.email)
    await page.goto('/account/wallets')
    await page.getByRole('button', { name: 'Adicionar' }).first().click()

    const primary = page.getByRole('form', { name: 'Carteira principal' })
    await primary.getByRole('button', { name: 'Salvar carteira' }).click()
    await expect(primary.getByRole('alert').filter({ hasText: 'Selecione uma rede' })).toBeVisible()
    await expect(primary.getByText('Use um endereço 0x com 40 caracteres hexadecimais')).toBeVisible()

    await primary.getByRole('textbox', { name: 'Nome de exibição' }).fill('Bruno Costa')
    await primary.getByRole('textbox', { name: 'Apelido da carteira' }).fill('Principal')
    await primary.getByRole('combobox', { name: 'Rede' }).click()
    await page.getByRole('option', { name: 'Ethereum Mainnet' }).click()
    await primary.getByRole('textbox', { name: 'Nome do perfil' }).fill('brunocosta')
    await primary.getByRole('textbox', { name: 'Endereço da carteira' }).fill('0x123')
    await primary.getByRole('combobox', { name: 'Tipo de carteira' }).click()
    await page.getByRole('option', { name: 'MetaMask' }).click()
    await primary.getByRole('textbox', { name: 'Código de indicação' }).fill('KURIO-BRUNO')
    await primary.getByRole('textbox', { name: 'E-mail' }).fill('bruno@kurio.dev')
    await primary.getByRole('textbox', { name: 'Nome ENS' }).fill('brunocosta')
    await primary.getByRole('button', { name: 'Salvar carteira' }).click()
    await expect(primary.getByText('Use um endereço 0x com 40 caracteres hexadecimais')).toBeVisible()

    await primary.getByRole('textbox', { name: 'Endereço da carteira' }).fill('0xB0B0000000000000000000000000000000000001')
    await primary.getByRole('button', { name: 'Salvar carteira' }).click()
    await expect(page.getByText('Carteira principal salva.')).toBeVisible()

    await page.getByLabel('Igual à carteira principal').check()
    const secondary = page.getByRole('form', { name: 'Carteira secundária' })
    await expect(secondary.getByRole('textbox', { name: 'Apelido da carteira' })).toHaveValue('Principal (reserva)')
    await secondary.getByRole('textbox', { name: 'Apelido da carteira' }).fill('Reserva')
    await secondary.getByRole('button', { name: 'Salvar carteira' }).click()
    await expect(page.getByText('Carteira secundária salva.')).toBeVisible()

    await page.reload()
    await expect(page.getByRole('form', { name: 'Carteira secundária' }).getByRole('textbox', { name: 'Apelido da carteira' })).toHaveValue('Reserva')
  })
})
