import { ApiError, NetworkError } from './errors'
import type {
  ErrorInterceptor,
  HttpClient,
  HttpClientConfig,
  HttpResponse,
  InterceptorManager,
  RequestInterceptor,
  RequestOptions,
  ResponseInterceptor,
} from './types'

function createInterceptorManager<T>(): InterceptorManager<T> & {
  handlers: Map<number, T>
} {
  let nextId = 0
  const handlers = new Map<number, T>()
  return {
    handlers,
    use(interceptor: T): number {
      const id = nextId++
      handlers.set(id, interceptor)
      return id
    },
    eject(id: number): void {
      handlers.delete(id)
    },
  }
}

function applyParams(url: URL, params: Record<string, string | number | boolean | undefined> | URLSearchParams): void {
  if (params instanceof URLSearchParams) {
    params.forEach((value, key) => url.searchParams.set(key, value))
    return
  }

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value))
    }
  }
}

function buildUrl(
  baseURL: string,
  path: string,
  params?: Record<string, string | number | boolean | undefined> | URLSearchParams,
): string {
  const url = new URL(path, baseURL)
  if (params) {
    applyParams(url, params)
  }
  return url.toString()
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return null
  }
  const contentType = response.headers.get('content-type')
  if (contentType?.includes('application/json')) {
    return response.json()
  }
  return response.text()
}

async function parseErrorBody(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return undefined
  }
}

function createAbortSetup(timeout: number, signal?: AbortSignal) {
  if (timeout <= 0 && !signal) {
    return { signal: undefined, cleanup: () => {} }
  }

  const controller = new AbortController()
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  if (timeout > 0) {
    timeoutId = setTimeout(() => controller.abort(), timeout)
  }

  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      if (timeoutId !== undefined) clearTimeout(timeoutId)
    },
  }
}

function buildRequestInit(
  method: string,
  config: HttpClientConfig,
  body?: unknown,
  options?: RequestOptions,
  signal?: AbortSignal,
): RequestInit {
  const init: RequestInit = {
    method,
    headers: {
      ...config.headers,
      ...options?.headers,
    },
    credentials: options?.credentials ?? config.credentials ?? 'same-origin',
    signal,
  }

  if (body !== undefined) {
    init.body = JSON.stringify(body)
  }

  return init
}

function processError(error: unknown, url: string): never {
  if (error instanceof ApiError || error instanceof NetworkError) {
    throw error
  }

  if (error instanceof Error) {
    throw new NetworkError(url, error)
  }

  throw new NetworkError(url, error)
}

export function createHttpClient(config: HttpClientConfig): HttpClient {
  const requestInterceptors = createInterceptorManager<RequestInterceptor>()
  const responseInterceptors = createInterceptorManager<ResponseInterceptor>()
  const errorInterceptors = createInterceptorManager<ErrorInterceptor>()

  async function applyRequestInterceptors(url: string, init: RequestInit): Promise<RequestInit> {
    let result = init
    for (const interceptor of requestInterceptors.handlers.values()) {
      result = await interceptor(url, result)
    }
    return result
  }

  async function applyResponseInterceptors(response: Response): Promise<Response> {
    let result = response
    for (const interceptor of responseInterceptors.handlers.values()) {
      result = await interceptor(result)
    }
    return result
  }

  async function applyErrorInterceptors(error: unknown): Promise<unknown> {
    let processed: unknown = error
    for (const interceptor of errorInterceptors.handlers.values()) {
      processed = await interceptor(processed)
    }
    return processed
  }

  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<HttpResponse<T>> {
    const url = buildUrl(config.baseURL, path, options?.params)
    const timeout = options?.timeout ?? config.timeout ?? 0
    const abort = createAbortSetup(timeout, options?.signal)

    try {
      const rawInit = buildRequestInit(method, config, body, options, abort.signal)
      const init = await applyRequestInterceptors(url, rawInit)

      const rawResponse = await fetch(url, init)
      const response = await applyResponseInterceptors(rawResponse)

      if (!response.ok) {
        const data = await parseErrorBody(response)
        throw new ApiError(response.status, response.statusText, url, data)
      }

      const data = (await parseResponseBody(response)) as T
      return { data, status: response.status, statusText: response.statusText, headers: response.headers }
    } catch (error) {
      const processed = await applyErrorInterceptors(error)
      if (processed instanceof Error) {
        processError(processed, url)
      }
      return processed as HttpResponse<T>
    } finally {
      abort.cleanup()
    }
  }

  return {
    get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('POST', path, body, options),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('PUT', path, body, options),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('PATCH', path, body, options),
    delete: <T>(path: string, options?: RequestOptions) =>
      request<T>('DELETE', path, undefined, options),
    interceptors: {
      request: requestInterceptors,
      response: responseInterceptors,
      error: errorInterceptors,
    },
  }
}
