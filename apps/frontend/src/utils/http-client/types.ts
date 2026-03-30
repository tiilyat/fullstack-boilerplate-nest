export interface HttpClientConfig {
  baseURL: string
  timeout?: number
  headers?: Record<string, string>
  credentials?: RequestCredentials
}

export interface RequestOptions {
  headers?: Record<string, string>
  params?: Record<string, string | number | boolean | undefined> | URLSearchParams
  timeout?: number
  signal?: AbortSignal
  credentials?: RequestCredentials
}

export interface HttpResponse<T> {
  data: T
  status: number
  statusText: string
  headers: Headers
}

export interface RequestInterceptor {
  (url: string, init: RequestInit): RequestInit | Promise<RequestInit>
}

export interface ResponseInterceptor {
  (response: Response): Response | Promise<Response>
}

export interface ErrorInterceptor {
  (error: unknown): unknown | Promise<unknown>
}

export interface InterceptorManager<T> {
  use: (interceptor: T) => number
  eject: (id: number) => void
}

export interface Interceptors {
  request: InterceptorManager<RequestInterceptor>
  response: InterceptorManager<ResponseInterceptor>
  error: InterceptorManager<ErrorInterceptor>
}

export interface HttpClient {
  get: <T>(path: string, options?: RequestOptions) => Promise<HttpResponse<T>>
  post: <T>(path: string, body?: unknown, options?: RequestOptions) => Promise<HttpResponse<T>>
  put: <T>(path: string, body?: unknown, options?: RequestOptions) => Promise<HttpResponse<T>>
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) => Promise<HttpResponse<T>>
  delete: <T>(path: string, options?: RequestOptions) => Promise<HttpResponse<T>>
  interceptors: Interceptors
}
