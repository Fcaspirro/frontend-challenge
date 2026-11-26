import { expect, type Page } from '@playwright/test'

export async function openReview(page: Page) {
  await page.goto('/checkout')
  await expect(page.getByRole('heading', { name: 'Perfil do colecionador' })).toBeVisible()
  await page.getByRole('button', { name: 'Confirmar compra' }).click()
  const dialog = page.getByRole('dialog', { name: 'Revise seu pedido' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByLabel('Calculando cotação')).toHaveCount(0)
  return dialog
}

export async function connectWallet(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'Revise seu pedido' })
  await dialog.getByRole('button', { name: 'Conectar carteira' }).click()
  await expect(dialog.getByText('Carteira conectada e pronta para assinar.')).toBeVisible()
  return dialog
}
