const DECIMALS = 18
const SCALE = 10n ** BigInt(DECIMALS)
const ETH_PATTERN = /^\d+(\.\d+)?$/

export function isEthAmount(value: string): boolean {
  return ETH_PATTERN.test(value)
}

export function toWei(value: string): bigint {
  if (!isEthAmount(value)) {
    throw new Error(`Invalid ETH amount: ${value}`)
  }

  const [whole = '0', fraction = ''] = value.split('.')
  const paddedFraction = fraction.slice(0, DECIMALS).padEnd(DECIMALS, '0')

  return BigInt(whole) * SCALE + BigInt(paddedFraction)
}

export function fromWei(wei: bigint): string {
  const sign = wei < 0n ? '-' : ''
  const absolute = wei < 0n ? -wei : wei
  const whole = absolute / SCALE
  const fraction = (absolute % SCALE).toString().padStart(DECIMALS, '0').replace(/0+$/, '')

  return fraction ? `${sign}${whole}.${fraction}` : `${sign}${whole}`
}

export function sumEth(values: string[]): string {
  return fromWei(values.reduce((total, value) => total + toWei(value), 0n))
}

export function subtractEth(value: string, amount: string): string {
  return fromWei(toWei(value) - toWei(amount))
}

export function multiplyEth(value: string, quantity: number): string {
  if (!Number.isInteger(quantity)) {
    throw new Error('Quantity must be an integer')
  }

  return fromWei(toWei(value) * BigInt(quantity))
}

export function percentOfEth(value: string, percent: number): string {
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
    throw new Error('Percent must be an integer between 0 and 100')
  }

  return fromWei((toWei(value) * BigInt(percent)) / 100n)
}

export function compareEth(a: string, b: string): -1 | 0 | 1 {
  const difference = toWei(a) - toWei(b)

  if (difference === 0n) return 0
  return difference > 0n ? 1 : -1
}

export function formatEth(value: string, minimumFractionDigits = 2): string {
  const [whole = '0', fraction = ''] = fromWei(toWei(value)).split('.')
  const visibleFraction = fraction.padEnd(minimumFractionDigits, '0')

  return `${whole}.${visibleFraction} ETH`
}
