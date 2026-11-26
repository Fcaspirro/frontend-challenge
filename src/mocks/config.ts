import { isScenarioId, SCENARIOS, type Scenario, type ScenarioId } from './scenarios'

export const MOCK_CONFIG_STORAGE_KEY = 'kurio:mock-config'
export const SCENARIO_QUERY_PARAM = 'scenario'

export type OneShotFault = 'checkoutPriceChange' | 'checkoutSoldOut' | 'orderTimeout'

interface MockConfig {
  scenario: ScenarioId
  consumed: OneShotFault[]
}

const DEFAULT_CONFIG: MockConfig = { scenario: 'default', consumed: [] }

let config: MockConfig = DEFAULT_CONFIG
const flakyAttempts = new Set<string>()

function persist() {
  localStorage.setItem(MOCK_CONFIG_STORAGE_KEY, JSON.stringify(config))
}

export function loadMockConfig() {
  const fromUrl = new URLSearchParams(window.location.search).get(SCENARIO_QUERY_PARAM)

  if (isScenarioId(fromUrl)) {
    config = { scenario: fromUrl, consumed: [] }
    persist()
    return
  }

  try {
    const stored = JSON.parse(localStorage.getItem(MOCK_CONFIG_STORAGE_KEY) ?? 'null') as MockConfig | null
    config = stored && isScenarioId(stored.scenario) ? stored : DEFAULT_CONFIG
  } catch {
    config = DEFAULT_CONFIG
  }
}

export function getScenarioId(): ScenarioId {
  return config.scenario
}

export function getScenario(): Scenario {
  return SCENARIOS[config.scenario]
}

export function setScenario(scenario: ScenarioId) {
  config = { scenario, consumed: [] }
  flakyAttempts.clear()
  persist()
}

export function consumeOneShotFault(fault: OneShotFault): boolean {
  if (!getScenario()[fault] || config.consumed.includes(fault)) return false

  config = { ...config, consumed: [...config.consumed, fault] }
  persist()
  return true
}

export function shouldFailFirstAttempt(endpoint: string): boolean {
  if (!getScenario().flaky || flakyAttempts.has(endpoint)) return false

  flakyAttempts.add(endpoint)
  return true
}
