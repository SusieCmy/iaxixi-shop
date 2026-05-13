// HTTP 与 API 响应通用类型
// 约定后端返回格式: { code, data, message }
//  - code === 0 表示成功,返回 data
//  - code !== 0 视为业务异常,抛 ApiError

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface PageQuery {
  page: number;
  pageSize: number;
}

export interface PageData<T> {
  list: T[];
  total: number;
}

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export interface RequestOptions {
  /** 是否跳过响应解包(直接返回原始 ApiResponse) */
  raw?: boolean;
  /** 自定义 headers */
  headers?: Record<string, string>;
  /** AbortSignal,由 vue-query 自动注入用于取消 */
  signal?: AbortSignal;
  /** 是否禁用自动错误提示(默认会全局提示) */
  silent?: boolean;
}

// 自定义错误类,带 code 与原始响应,方便上层条件处理
export class ApiError extends Error {
  code: number;
  data: unknown;
  constructor(code: number, message: string, data: unknown = null) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.data = data;
  }
}
