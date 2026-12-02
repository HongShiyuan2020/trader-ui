import { z } from 'zod';
import { env } from '@/config/env';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiErrorOptions {
  status: number;
  code?: string | number;
  details?: unknown;
  isValidationError?: boolean;
  isTimeout?: boolean;
}

/**
 * Normalized API error distinguishing HTTP, network/timeout, and Zod validation failures.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  readonly isValidationError: boolean;
  readonly isTimeout: boolean;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code !== undefined ? String(options.code) : 'API_ERROR';
    this.details = options.details;
    this.isValidationError = options.isValidationError ?? false;
    this.isTimeout = options.isTimeout ?? false;
  }
}

export interface RequestConfig<TResponse> {
  method?: HttpMethod;
  params?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  timeoutMs?: number;
  skipBaseUrl?: boolean;
  schema?: z.ZodType<TResponse>;
}

type TokenGetter = () => string | null;
type UnauthorizedHandler = () => void;
type MockTransport = (url: string, init: RequestInit) => Promise<Response | null>;

class ApiClient {
  private readonly baseUrl: string;
  private readonly defaultTimeoutMs = 15_000;
  private getToken: TokenGetter = () => null;
  private onUnauthorized: UnauthorizedHandler = () => {};
  private mockTransport: MockTransport | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  configureAuth(options: { getToken: TokenGetter; onUnauthorized: UnauthorizedHandler }) {
    this.getToken = options.getToken;
    this.onUnauthorized = options.onUnauthorized;
  }

  registerMockTransport(transport: MockTransport) {
    this.mockTransport = transport;
  }

  private buildUrl(
    path: string,
    params?: Record<string, string | number | boolean | undefined | null>,
    skipBaseUrl = false,
  ): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const rawUrl = skipBaseUrl ? normalizedPath : `${this.baseUrl}${normalizedPath}`;

    if (!params) return rawUrl;

    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    }

    const queryString = searchParams.toString();
    return queryString ? `${rawUrl}?${queryString}` : rawUrl;
  }

  async request<TResponse = unknown>(
    path: string,
    config: RequestConfig<TResponse> = {},
  ): Promise<TResponse> {
    const {
      method = 'GET',
      params,
      body,
      headers,
      signal,
      timeoutMs,
      skipBaseUrl = false,
      schema,
    } = config;

    const url = this.buildUrl(path, params, skipBaseUrl);
    const controller = new AbortController();
    const timeout = timeoutMs ?? this.defaultTimeoutMs;
    const timeoutId = globalThis.setTimeout(() => controller.abort(), timeout);

    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) {
        controller.abort();
      } else {
        signal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    const mergedHeaders = new Headers(headers);
    if (body !== undefined && !(body instanceof FormData) && !mergedHeaders.has('Content-Type')) {
      mergedHeaders.set('Content-Type', 'application/json');
    }

    const token = this.getToken();
    if (token && !mergedHeaders.has('Authorization')) {
      mergedHeaders.set('Authorization', `Bearer ${token}`);
    }

    const init: RequestInit = {
      method,
      headers: mergedHeaders,
      signal: controller.signal,
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    };

    try {
      let response: Response | null = null;
      if (this.mockTransport) {
        response = await this.mockTransport(url, init);
      }
      if (!response) {
        response = await fetch(url, init);
      }

      const contentType = response.headers.get('content-type') ?? '';
      const isJson = contentType.includes('application/json');
      const payload =
        response.status === 204
          ? undefined
          : isJson
            ? await response.json()
            : await response.text();

      if (!response.ok) {
        const errorMessage =
          typeof payload === 'object' && payload !== null && 'message' in payload
            ? String((payload as { message: unknown }).message)
            : typeof payload === 'string' && payload
              ? payload
              : `请求失败 (${response.status})`;
        const errorCode =
          typeof payload === 'object' && payload !== null && 'code' in payload
            ? String((payload as { code: unknown }).code)
            : `HTTP_${response.status}`;

        // Backend uses 401 both for missing/expired JWT (40101/40102 "Token Expeired!")
        // and admin-only permission checks (40102 "No Authority!"). Only expire session for auth failures.
        if (
          response.status === 401 &&
          (errorCode === '40101' || errorMessage.toLowerCase().includes('token'))
        ) {
          this.onUnauthorized();
        }

        throw new ApiError(errorMessage, {
          status: response.status,
          code: errorCode,
          details: payload,
        });
      }

      if (schema) {
        const result = schema.safeParse(payload);
        if (!result.success) {
          throw new ApiError('接口返回数据结构校验失败', {
            status: 500,
            code: 'SCHEMA_VALIDATION_ERROR',
            details: z.treeifyError(result.error),
            isValidationError: true,
          });
        }
        return result.data;
      }

      return payload as TResponse;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof DOMException && error.name === 'AbortError') {
        const isTimeout = !signal?.aborted;
        throw new ApiError(isTimeout ? '请求超时，请稍后重试' : '请求已取消', {
          status: 408,
          code: isTimeout ? 'REQUEST_TIMEOUT' : 'REQUEST_ABORTED',
          isTimeout,
        });
      }
      throw new ApiError(error instanceof Error ? error.message : '网络请求异常', {
        status: 0,
        code: 'NETWORK_ERROR',
        details: error,
      });
    } finally {
      globalThis.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  get<TResponse>(path: string, config?: Omit<RequestConfig<TResponse>, 'method' | 'body'>) {
    return this.request<TResponse>(path, { ...config, method: 'GET' });
  }

  post<TResponse>(
    path: string,
    body?: unknown,
    config?: Omit<RequestConfig<TResponse>, 'method' | 'body'>,
  ) {
    return this.request<TResponse>(path, { ...config, method: 'POST', body });
  }

  put<TResponse>(
    path: string,
    body?: unknown,
    config?: Omit<RequestConfig<TResponse>, 'method' | 'body'>,
  ) {
    return this.request<TResponse>(path, { ...config, method: 'PUT', body });
  }

  patch<TResponse>(
    path: string,
    body?: unknown,
    config?: Omit<RequestConfig<TResponse>, 'method' | 'body'>,
  ) {
    return this.request<TResponse>(path, { ...config, method: 'PATCH', body });
  }

  delete<TResponse>(path: string, config?: Omit<RequestConfig<TResponse>, 'method'>) {
    return this.request<TResponse>(path, { ...config, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient(env.VITE_API_BASE_URL);
