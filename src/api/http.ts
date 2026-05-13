// HTTP 客户端
// - 统一前置 baseURL,从 VITE_API_BASE_URL 读取,未配置时启用 mock 拦截
// - 统一响应解包 (code !== 0 抛 ApiError)
// - 统一错误提示 (除非 silent: true)
// - 与 vue-query 协同: 支持 AbortSignal 取消

import { mockFetch } from "./mock-server";
import { ApiError, type ApiResponse, type HttpMethod, type RequestOptions } from "./types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";
const USE_MOCK = !BASE_URL;

// 全局错误处理钩子,由 setupHttpErrorReporter 注入(避免 http 层硬依赖 Naive UI)
let globalErrorReporter: ((err: ApiError) => void) | null = null;

export function setupHttpErrorReporter(reporter: (err: ApiError) => void) {
  globalErrorReporter = reporter;
}

function buildUrl(path: string, query?: Record<string, unknown>): string {
  let url = path;
  if (query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === "") continue;
      params.append(k, String(v));
    }
    const qs = params.toString();
    if (qs) url += (url.includes("?") ? "&" : "?") + qs;
  }
  return url;
}

async function request<T>(
  method: HttpMethod,
  path: string,
  options: {
    query?: Record<string, unknown>;
    body?: unknown;
  } & RequestOptions = {},
): Promise<T> {
  const url = buildUrl(path, options.query);
  let resp: ApiResponse<T>;

  try {
    if (USE_MOCK) {
      resp = (await mockFetch(method, url, options.body)) as ApiResponse<T>;
    } else {
      const response = await fetch(`${BASE_URL}${url}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: options.signal,
      });

      if (!response.ok) {
        throw new ApiError(response.status, `HTTP ${response.status} ${response.statusText}`);
      }
      resp = (await response.json()) as ApiResponse<T>;
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    // AbortError 由 vue-query 处理,不上报
    if (e instanceof Error && e.name === "AbortError") throw e;
    const err = new ApiError(-1, e instanceof Error ? e.message : "网络异常");
    if (!options.silent) globalErrorReporter?.(err);
    throw err;
  }

  if (options.raw) return resp as unknown as T;

  if (resp.code !== 0) {
    const err = new ApiError(resp.code, resp.message || `请求失败 (${resp.code})`, resp.data);
    if (!options.silent) globalErrorReporter?.(err);
    throw err;
  }
  return resp.data;
}

export const http = {
  get<T>(path: string, query?: Record<string, unknown>, options?: RequestOptions) {
    return request<T>("GET", path, { query, ...options });
  },
  post<T>(path: string, body?: unknown, options?: RequestOptions) {
    return request<T>("POST", path, { body, ...options });
  },
  put<T>(path: string, body?: unknown, options?: RequestOptions) {
    return request<T>("PUT", path, { body, ...options });
  },
  patch<T>(path: string, body?: unknown, options?: RequestOptions) {
    return request<T>("PATCH", path, { body, ...options });
  },
  del<T>(path: string, options?: RequestOptions) {
    return request<T>("DELETE", path, options);
  },
};

export { ApiError };
