export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? '',
  realtimeUrl: import.meta.env.VITE_REALTIME_URL ?? 'wss://realtime.kurio.dev',
  enableMocks: import.meta.env.VITE_ENABLE_MOCKS === 'true',
}
