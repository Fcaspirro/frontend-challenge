import { delay, HttpResponse, type DefaultBodyType, type HttpResponseResolver, type PathParams } from 'msw'
import type { z } from 'zod'
import { API_VERSION_PREFIX, type ErrorCode } from '@/api/contracts'
import { getScenario, shouldFailFirstAttempt } from './config'
import { initDatabase } from './db/database'
import { settleDueOrders } from './services/orders'

export function apiPath(path: string) {
  return `*${API_VERSION_PREFIX}${path}`
}

export function apiError(
  status: number,
  code: ErrorCode,
  message: string,
  extra: { fields?: Record<string, string>; details?: unknown } = {},
) {
  return HttpResponse.json({ error: { code, message, ...extra } }, { status })
}

export function fail(
  status: number,
  code: ErrorCode,
  message: string,
  extra?: { fields?: Record<string, string>; details?: unknown },
): never {
  throw apiError(status, code, message, extra)
}

function hash(value: string): number {
  let result = 0
  for (const char of value) {
    result = (result * 31 + char.charCodeAt(0)) >>> 0
  }
  return result
}

function latencyFor(request: Request): number {
  const { latency } = getScenario()
  if (latency.type === 'fixed') return latency.ms

  const range = latency.maxMs - latency.minMs
  return latency.minMs + (hash(request.url) % (range + 1))
}

export function endpointKey(request: Request) {
  const url = new URL(request.url)
  return `${request.method} ${url.pathname}`
}

export function withNetwork<
  Params extends PathParams<keyof Params> = PathParams,
  RequestBody extends DefaultBodyType = DefaultBodyType,
>(resolver: HttpResponseResolver<Params, RequestBody>): HttpResponseResolver<Params, RequestBody> {
  return async (info) => {
    await initDatabase()

    if (getScenario().offline) {
      return HttpResponse.error()
    }

    await delay(latencyFor(info.request))

    if (shouldFailFirstAttempt(endpointKey(info.request))) {
      return apiError(503, 'SERVICE_UNAVAILABLE', 'O serviço está temporariamente indisponível.')
    }

    settleDueOrders()
    return resolver(info)
  }
}

export async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T
  } catch {
    return fail(400, 'VALIDATION_ERROR', 'O corpo da requisição é inválido.')
  }
}

export async function parseBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const result = schema.safeParse(await readJson<unknown>(request))

  if (!result.success) {
    const fields = Object.fromEntries(
      result.error.issues.map((issue) => [issue.path.map(String).join('.'), 'Valor inválido']),
    )
    return fail(422, 'VALIDATION_ERROR', 'Alguns campos estão inválidos.', { fields })
  }

  return result.data
}
