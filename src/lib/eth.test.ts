import { describe, expect, it } from 'vitest'
import {
  compareEth,
  formatEth,
  fromWei,
  multiplyEth,
  percentOfEth,
  subtractEth,
  sumEth,
  toWei,
} from './eth'

describe('eth math', () => {
  it('keeps precision where floating point fails', () => {
    expect(sumEth(['0.1', '0.2'])).toBe('0.3')
    expect(sumEth(['2.38', '8.34', '16.11', '0.016'])).toBe('26.846')
  })

  it('multiplies by integer quantities', () => {
    expect(multiplyEth('1.19', 2)).toBe('2.38')
    expect(multiplyEth('1.39', 6)).toBe('8.34')
    expect(() => multiplyEth('1', 1.5)).toThrow()
  })

  it('converts between ETH strings and wei', () => {
    expect(toWei('1')).toBe(10n ** 18n)
    expect(fromWei(toWei('0.000000000000000001'))).toBe('0.000000000000000001')
    expect(fromWei(0n)).toBe('0')
    expect(() => toWei('1,5')).toThrow()
  })

  it('calculates percentages rounding down to the wei', () => {
    expect(percentOfEth('26.83', 10)).toBe('2.683')
    expect(percentOfEth('0.000000000000000003', 50)).toBe('0.000000000000000001')
  })

  it('subtracts and compares', () => {
    expect(subtractEth('1.19', '0.19')).toBe('1')
    expect(compareEth('1.19', '1.190')).toBe(0)
    expect(compareEth('1.2', '1.19')).toBe(1)
  })

  it('formats with a minimum of two decimals', () => {
    expect(formatEth('26.83')).toBe('26.83 ETH')
    expect(formatEth('26.846')).toBe('26.846 ETH')
    expect(formatEth('0')).toBe('0.00 ETH')
    expect(formatEth('1.5')).toBe('1.50 ETH')
  })
})
