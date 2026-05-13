// Mock 拦截层
// - 项目没有真实后端时,根据 URL pattern 匹配 mock handler 返回数据
// - 模拟 300ms 网络延迟,贴近真实体感
// - 通过 VITE_API_BASE_URL 环境变量可一键切换到真实接口

import { mockBanners, mockCheckinConfig, mockCoupons } from "@/mocks/marketing";
import { mockOrders, mockRefunds } from "@/mocks/orders";
import { mockPosts } from "@/mocks/posts";
import { mockCategories, mockProducts, mockStocks } from "@/mocks/products";
import { mockDictionaries, mockLogs, mockRoles } from "@/mocks/system";
import { mockPointRecords, mockUsers } from "@/mocks/users";
import { mockDashboardStats, mockHotProducts, mockTodos, mockTrends } from "@/mocks/workbench";

import type { ApiResponse } from "./types";

// ========================= 工具 =========================

function ok<T>(data: T): ApiResponse<T> {
  return { code: 0, message: "OK", data };
}

function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseQuery(url: string): URLSearchParams {
  const idx = url.indexOf("?");
  return new URLSearchParams(idx >= 0 ? url.slice(idx + 1) : "");
}

function pagedFilter<T>(
  source: T[],
  params: URLSearchParams,
  matcher?: (row: T, q: URLSearchParams) => boolean,
): ApiResponse<{ list: T[]; total: number }> {
  const page = Number(params.get("page") ?? 1);
  const pageSize = Number(params.get("pageSize") ?? 10);
  const filtered = matcher ? source.filter((r) => matcher(r, params)) : source;
  const start = (page - 1) * pageSize;
  return ok({ list: filtered.slice(start, start + pageSize), total: filtered.length });
}

// ========================= Handler 注册表 =========================
// key 形如 "GET /products" / "POST /products" / "GET /products/:id"

type Handler = (params: {
  url: string;
  query: URLSearchParams;
  body: unknown;
  pathParams: Record<string, string>;
}) => unknown;

const handlers = new Map<string, Handler>();

function register(method: string, path: string, handler: Handler) {
  handlers.set(`${method} ${path}`, handler);
}

// ---- 商品 ----
register("GET", "/products", ({ query }) =>
  pagedFilter(mockProducts, query, (p, q) => {
    const kw = q.get("keyword");
    const category = q.get("categoryId");
    const status = q.get("status");
    if (kw && !p.name.includes(kw)) return false;
    if (category && p.categoryId !== category) return false;
    if (status && p.status !== Number(status)) return false;
    return true;
  }),
);
register("GET", "/products/:id", ({ pathParams }) => {
  const p = mockProducts.find((x) => x.id === pathParams.id);
  return p ? ok(p) : { code: 404, message: "商品不存在", data: null };
});
register("GET", "/categories", () => ok(mockCategories));
register("GET", "/stocks", ({ query }) =>
  pagedFilter(mockStocks, query, (s, q) => {
    const kw = q.get("keyword");
    return !kw || s.productName.includes(kw) || s.sku.includes(kw);
  }),
);

// ---- 订单 ----
register("GET", "/orders", ({ query }) =>
  pagedFilter(mockOrders, query, (o, q) => {
    const kw = q.get("keyword");
    const status = q.get("status");
    if (kw && !o.orderNo.includes(kw) && !o.userName.includes(kw)) return false;
    if (status && o.status !== status) return false;
    return true;
  }),
);
register("GET", "/refunds", ({ query }) =>
  pagedFilter(mockRefunds, query, (r, q) => {
    const kw = q.get("keyword");
    const status = q.get("status");
    if (kw && !r.orderNo.includes(kw) && !r.userName.includes(kw)) return false;
    if (status && r.status !== status) return false;
    return true;
  }),
);

// ---- 用户 ----
register("GET", "/users", ({ query }) =>
  pagedFilter(mockUsers, query, (u, q) => {
    const kw = q.get("keyword");
    const level = q.get("level");
    const status = q.get("status");
    if (kw && !u.nickname.includes(kw) && !u.phone.includes(kw)) return false;
    if (level && u.level !== level) return false;
    if (status && u.status !== status) return false;
    return true;
  }),
);
register("GET", "/users/:id", ({ pathParams }) => {
  const u = mockUsers.find((x) => x.id === pathParams.id);
  return u ? ok(u) : { code: 404, message: "用户不存在", data: null };
});
register("GET", "/points", ({ query }) =>
  pagedFilter(mockPointRecords, query, (r, q) => {
    const kw = q.get("keyword");
    const type = q.get("type");
    if (kw && !r.userName.includes(kw)) return false;
    if (type && r.type !== type) return false;
    return true;
  }),
);

// ---- 营销 ----
register("GET", "/banners", () => ok(mockBanners));
register("GET", "/coupons", ({ query }) =>
  pagedFilter(mockCoupons, query, (c, q) => {
    const kw = q.get("keyword");
    const status = q.get("status");
    if (kw && !c.name.includes(kw)) return false;
    if (status && c.status !== status) return false;
    return true;
  }),
);
register("GET", "/checkin/config", () => ok(mockCheckinConfig));
register("PUT", "/checkin/config", ({ body }) => ok(body));

// ---- 内容 ----
register("GET", "/posts", ({ query }) =>
  pagedFilter(mockPosts, query, (p, q) => {
    const kw = q.get("keyword");
    const status = q.get("status");
    if (kw && !p.content.includes(kw) && !p.authorName.includes(kw)) return false;
    if (status && p.status !== status) return false;
    return true;
  }),
);

// ---- 系统 ----
register("GET", "/roles", () => ok(mockRoles));
register("GET", "/dictionaries", ({ query }) => {
  const group = query.get("groupCode");
  return ok(group ? mockDictionaries.filter((d) => d.groupCode === group) : mockDictionaries);
});
register("GET", "/logs", ({ query }) =>
  pagedFilter(mockLogs, query, (l, q) => {
    const kw = q.get("keyword");
    const mod = q.get("module");
    if (kw && !l.operator.includes(kw) && !l.detail.includes(kw)) return false;
    if (mod && l.module !== mod) return false;
    return true;
  }),
);

// ---- 工作台 ----
register("GET", "/workbench/dashboard", () =>
  ok({
    stats: mockDashboardStats,
    trends: mockTrends,
    hotProducts: mockHotProducts,
  }),
);
register("GET", "/workbench/todos", ({ query }) => {
  const status = query.get("status");
  const priority = query.get("priority");
  return ok(
    mockTodos.filter((t) => {
      if (status && t.status !== status) return false;
      if (priority && t.priority !== priority) return false;
      return true;
    }),
  );
});

// ========================= 匹配与执行 =========================

interface MatchedHandler {
  handler: Handler;
  pathParams: Record<string, string>;
}

function matchHandler(method: string, pathname: string): MatchedHandler | null {
  // 精确匹配
  const exact = handlers.get(`${method} ${pathname}`);
  if (exact) return { handler: exact, pathParams: {} };

  // 路径参数匹配 (如 /products/:id)
  for (const [key, handler] of handlers) {
    const [m, p] = key.split(" ");
    if (m !== method || !p?.includes(":")) continue;
    const pattern = p.replace(/:(\w+)/g, "(?<$1>[^/]+)");
    const re = new RegExp(`^${pattern}$`);
    const match = pathname.match(re);
    if (match) return { handler, pathParams: match.groups ?? {} };
  }
  return null;
}

export async function mockFetch(
  method: string,
  fullUrl: string,
  body: unknown,
): Promise<ApiResponse> {
  await delay();
  const [pathname] = fullUrl.split("?");
  const matched = matchHandler(method, pathname!);
  if (!matched) {
    return { code: 404, message: `未匹配到 mock handler: ${method} ${pathname}`, data: null };
  }
  const query = parseQuery(fullUrl);
  const result = matched.handler({ url: fullUrl, query, body, pathParams: matched.pathParams });
  // handler 直接返回 ApiResponse 形态或裸 data,统一包装
  if (
    result &&
    typeof result === "object" &&
    "code" in result &&
    "data" in result &&
    "message" in result
  ) {
    return result as ApiResponse;
  }
  return ok(result);
}
