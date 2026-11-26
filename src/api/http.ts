import axios, { isAxiosError, type AxiosRequestConfig } from 'axios'
import type { z } from 'zod'
import { getGuestId, getSessionToken } from '@/features/auth/credentials'
import { env } from '@/lib/env'
import { API_VERSION_PREFIX } from './contracts'
import { ApiError, toApiError } from './errors'

export const REQUEST_TIMEOUT_MS = 8000

type SessionInvalidHandler = (error: ApiError) => void

let onSessionInvalid: SessionInvalidHandler = () => undefined

export function setSessionInvalidHandler(handler: SessionInvalidHandler) {
  onSessionInvalid = handler
}

export const http = axios.create({
  baseURL: `${env.apiUrl}${API_VERSION_PREFIX}`,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = getSessionToken()

  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  config.headers.set('X-Guest-Id', getGuestId())

  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error)
    const sentToken = isAxiosError(error) && error.config?.headers.has('Authorization')

    if (sentToken && (apiError.code === 'SESSION_EXPIRED' || apiError.code === 'UNAUTHENTICATED')) {
      onSessionInvalid(apiError)
    }

    return Promise.reject(apiError)
  },
)

export async function request<T>(schema: z.ZodType<T>, config: AxiosRequestConfig): Promise<T> {
  const response = await http.request<unknown>(config)
  const parsed = schema.safeParse(response.data)

  if (!parsed.success) {
    throw new ApiError({ status: response.status, code: 'INVALID_RESPONSE', details: parsed.error.issues })
  }

  return parsed.data
}

export async function send(config: AxiosRequestConfig): Promise<void> {
  await http.request(config)
}
