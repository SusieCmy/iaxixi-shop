// 商品模块 API + vue-query hooks
// - 调用函数: productsApi.*  (在 mutation/手动场景使用)
// - 响应式查询: useProductsQuery / useProductDetailQuery / useCategoriesQuery / useStocksQuery
// - 变更: useProductMutation / useDeleteProductMutation

import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";

import { http } from "../http";
import type { PageData, PageQuery } from "../types";
import type { Product, ProductCategory, ProductStatus, ProductStock } from "@/types";

// ========================= QueryKey =========================
// 层级化设计: ["products", scope, ...args]
// 便于 invalidateQueries({ queryKey: ["products"] }) 批量失效

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params: ProductListQuery) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  categories: () => ["categories"] as const,
  stocks: (params: PageQuery & { keyword?: string }) =>
    ["stocks", "list", params] as const,
};

// ========================= 调用函数 =========================

export interface ProductListQuery extends PageQuery {
  keyword?: string;
  categoryId?: string;
  status?: ProductStatus;
}

export const productsApi = {
  list: (params: ProductListQuery) =>
    http.get<PageData<Product>>("/products", params as Record<string, unknown>),
  detail: (id: string) => http.get<Product>(`/products/${id}`),
  create: (data: Partial<Product>) => http.post<Product>("/products", data),
  update: (id: string, data: Partial<Product>) => http.put<Product>(`/products/${id}`, data),
  remove: (id: string) => http.del<void>(`/products/${id}`),

  categories: () => http.get<ProductCategory[]>("/categories"),
  stocks: (params: PageQuery & { keyword?: string }) =>
    http.get<PageData<ProductStock>>("/stocks", params as Record<string, unknown>),
};

// ========================= Hooks =========================

export function useProductsQuery(params: MaybeRefOrGetter<ProductListQuery>) {
  return useQuery({
    queryKey: [...productKeys.lists(), params],
    queryFn: ({ signal }) => http.get<PageData<Product>>(
      "/products",
      toValue(params) as Record<string, unknown>,
      { signal },
    ),
    placeholderData: (prev) => prev,
  });
}

export function useProductDetailQuery(id: MaybeRefOrGetter<string>) {
  return useQuery({
    queryKey: [...productKeys.details(), id],
    queryFn: ({ signal }) => http.get<Product>(`/products/${toValue(id)}`, undefined, { signal }),
    enabled: () => !!toValue(id),
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: productKeys.categories(),
    queryFn: ({ signal }) => http.get<ProductCategory[]>("/categories", undefined, { signal }),
    staleTime: 1000 * 60 * 30, // 分类相对稳定,缓存 30 分钟
  });
}

export function useStocksQuery(params: MaybeRefOrGetter<PageQuery & { keyword?: string }>) {
  return useQuery({
    queryKey: ["stocks", "list", params],
    queryFn: ({ signal }) =>
      http.get<PageData<ProductStock>>(
        "/stocks",
        toValue(params) as Record<string, unknown>,
        { signal },
      ),
    placeholderData: (prev) => prev,
  });
}

export function useProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id?: string; data: Partial<Product> }) =>
      vars.id ? productsApi.update(vars.id, vars.data) : productsApi.create(vars.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}
