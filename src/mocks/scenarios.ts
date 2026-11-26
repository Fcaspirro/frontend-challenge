export type LatencyProfile =
  | { type: 'fixed'; ms: number }
  | { type: 'variable'; minMs: number; maxMs: number }

export interface Scenario {
  label: string
  description: string
  latency: LatencyProfile
  offline?: boolean
  catalogError?: boolean
  emptyCatalog?: boolean
  flaky?: boolean
  favoritesFailure?: boolean
  checkoutPriceChange?: boolean
  checkoutSoldOut?: boolean
  orderTimeout?: boolean
  paymentDeclined?: boolean
  walletRejected?: boolean
}

export const SCENARIOS = {
  default: {
    label: 'Padrão',
    description: 'Tudo funcionando com latência curta e pagamento aprovado.',
    latency: { type: 'fixed', ms: 120 },
  },
  slow: {
    label: 'Rede lenta',
    description: 'Todas as respostas demoram 2,5 segundos.',
    latency: { type: 'fixed', ms: 2500 },
  },
  'variable-latency': {
    label: 'Latência variável',
    description: 'Cada busca tem um tempo de resposta diferente e as respostas podem chegar fora de ordem.',
    latency: { type: 'variable', minMs: 150, maxMs: 2200 },
  },
  'empty-catalog': {
    label: 'Catálogo vazio',
    description: 'A listagem de NFTs não retorna resultados.',
    latency: { type: 'fixed', ms: 120 },
    emptyCatalog: true,
  },
  offline: {
    label: 'Sem conexão',
    description: 'Todas as chamadas à API falham por falta de rede.',
    latency: { type: 'fixed', ms: 120 },
    offline: true,
  },
  'catalog-error': {
    label: 'Catálogo indisponível',
    description: 'A listagem e o detalhe respondem com erro 503.',
    latency: { type: 'fixed', ms: 120 },
    catalogError: true,
  },
  flaky: {
    label: 'Falha na primeira tentativa',
    description: 'A primeira chamada de cada endpoint responde 503 e a seguinte funciona.',
    latency: { type: 'fixed', ms: 120 },
    flaky: true,
  },
  'favorites-failure': {
    label: 'Favoritos com falha',
    description: 'Adicionar ou remover favoritos responde com erro 500.',
    latency: { type: 'fixed', ms: 400 },
    favoritesFailure: true,
  },
  'checkout-price-change': {
    label: 'Preço alterado na compra',
    description: 'No envio do pedido o preço do primeiro item sobe e a cotação precisa ser revista.',
    latency: { type: 'fixed', ms: 120 },
    checkoutPriceChange: true,
  },
  'checkout-sold-out': {
    label: 'Edição esgotada na compra',
    description: 'No envio do pedido a edição do primeiro item esgota.',
    latency: { type: 'fixed', ms: 120 },
    checkoutSoldOut: true,
  },
  'order-timeout': {
    label: 'Timeout no pedido',
    description: 'O pedido é criado mas a primeira resposta demora mais que o limite do cliente.',
    latency: { type: 'fixed', ms: 120 },
    orderTimeout: true,
  },
  'payment-declined': {
    label: 'Pagamento recusado',
    description: 'A rede recusa o pagamento depois de alguns segundos.',
    latency: { type: 'fixed', ms: 120 },
    paymentDeclined: true,
  },
  'wallet-rejected': {
    label: 'Carteira recusa conexão',
    description: 'A carteira recusa o pedido de conexão.',
    latency: { type: 'fixed', ms: 120 },
    walletRejected: true,
  },
} satisfies Record<string, Scenario>

export type ScenarioId = keyof typeof SCENARIOS

export const SCENARIO_IDS = Object.keys(SCENARIOS) as ScenarioId[]

export function isScenarioId(value: unknown): value is ScenarioId {
  return typeof value === 'string' && value in SCENARIOS
}

export const ORDER_SETTLE_DELAY_MS = 3000
export const ORDER_TIMEOUT_DELAY_MS = 12000
export const SESSION_TTL_MS = 30 * 60 * 1000
