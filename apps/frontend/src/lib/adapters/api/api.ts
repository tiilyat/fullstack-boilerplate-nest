import { createHttpClient } from '#/utils/http-client'

export const apiHttpClient = createHttpClient({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: 'include',
})
