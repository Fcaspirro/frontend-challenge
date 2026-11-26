import { describe, expect, it } from 'vitest'
import { safeRedirect } from './redirect'

describe('safeRedirect', () => {
  it('keeps internal paths with their query string', () => {
    expect(safeRedirect('/checkout')).toBe('/checkout')
    expect(safeRedirect('/market?q=ape')).toBe('/market?q=ape')
  })

  it('blocks external or looping destinations', () => {
    expect(safeRedirect('https://evil.example')).toBe('/')
    expect(safeRedirect('//evil.example')).toBe('/')
    expect(safeRedirect('/login?redirect=/cart')).toBe('/')
    expect(safeRedirect(undefined)).toBe('/')
  })
})
