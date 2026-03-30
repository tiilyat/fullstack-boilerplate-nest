export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly url: string,
    public readonly data?: unknown,
  ) {
    super(`HTTP ${status}: ${statusText}`)
    this.name = 'ApiError'
  }
}

export class NetworkError extends Error {
  constructor(
    public readonly url: string,
    public readonly cause?: unknown,
  ) {
    super(`Network error for ${url}`)
    this.name = 'NetworkError'
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError
}

export function isUnauthorized(error: unknown): boolean {
  return isApiError(error) && error.status === 401
}

export function isNotFound(error: unknown): boolean {
  return isApiError(error) && error.status === 404
}

export function isBadRequest(error: unknown): boolean {
  return isApiError(error) && error.status === 400
}

export function isForbidden(error: unknown): boolean {
  return isApiError(error) && error.status === 403
}

export function isServerError(error: unknown): boolean {
  return isApiError(error) && error.status >= 500 && error.status < 600
}
