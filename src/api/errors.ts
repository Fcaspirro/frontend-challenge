import { isAxiosError } from 'axios'
import { apiErrorBodySchema, type ErrorCode } from './contracts'

export type ClientErrorCode = ErrorCode | 'NETWORK_ERROR' | 'TIMEOUT' | 'INVALID_RESPONSE' | 'UNKNOWN'

const FALLBACK_MESSAGES: Partial<Record<ClientErrorCode, string>> = {
  NETWORK_ERROR: 'Não foi possível conectar. Verifique sua internet e tente novamente.',
  TIMEOUT: 'O servidor demorou para responder. Tente novamente.',
  INVALID_RESPONSE: 'Recebemos uma resposta inesperada do servidor.',
  UNKNOWN: 'Algo deu errado. Tente novamente.',
}

export class ApiError extends Error {
  readonly status: number
  readonly code: ClientErrorCode
  readonly fields: Record<string, string>
  readonly details: unknown

  constructor(options: {
    status: number
    code: ClientErrorCode
    message?: string
    fields?: Record<string, string>
    details?: unknown
  }) {
    super(options.message ?? FALLBACK_MESSAGES[options.code] ?? FALLBACK_MESSAGES.UNKNOWN)
    this.name = 'ApiError'
    this.status = options.status
    this.code = options.code
    this.fields = options.fields ?? {}
    this.details = options.details
  }

  get isTransient() {
    return this.code === 'NETWORK_ERROR' || this.code === 'TIMEOUT' || this.status >= 500
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError({ status: 0, code: 'TIMEOUT' })
    }

    if (!error.response) {
      return new ApiError({ status: 0, code: 'NETWORK_ERROR' })
    }

    const parsed = apiErrorBodySchema.safeParse(error.response.data)
    if (parsed.success) {
      return new ApiError({ status: error.response.status, ...parsed.data.error })
    }

    return new ApiError({ status: error.response.status, code: error.response.status >= 500 ? 'INTERNAL_ERROR' : 'UNKNOWN' })
  }

  return new ApiError({ status: 0, code: 'UNKNOWN' })
}

export function isApiError(error: unknown, ...codes: ClientErrorCode[]): error is ApiError {
  return error instanceof ApiError && (codes.length === 0 || codes.includes(error.code))
}

export function errorMessage(error: unknown): string {
  return toApiError(error).message
}
