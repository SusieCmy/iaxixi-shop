// 商品 / SKU API + vue-query hooks
// - 路径：/admin/product/* （后台管理专用）
// - 与小程序消费端 /product 分离
// - 列表 / 详情 / 创建 / 更新 / 删除 / 上下架 / SKU 子资源

import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";

import { http } from "../http";
import type { PageData, PageQuery } from "../types";
import type {
  Product,
  ProductDetail,
  ProductSku,
  ProductStock,
  SpecOption,
} from "@/types";

// ========================= QueryKey =========================

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params: ProductListQuery) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  skus: (productId: string) => [...productKeys.all, "skus", productId] as const,
  stocks: (params: PageQuery & { keyword?: string }) =>
    ["stocks", "list", params] as const,
};

// ========================= 入参 =========================

export interface ProductListQuery extends PageQuery {
  keyword?: string;
  categoryId?: string;
  status?: number; // 0=下架 1=上架
}

export interface ProductPayload {
  name: string;
  categoryId: string;
  description?: string;
  coverImage?: string;
  images?: string[];
  price: number;
  originalPrice?: number | null;
  stock?: number;
  tags?: string[];
  specOptions?: SpecOption[];
  status?: number;
}

export interface SkuPayload {
  skuName: string;
  skuCode?: string;
  price: number;
  stock?: number;
  image?: string;
  attributes?: Record<string, string>;
}

/** SKU 矩阵批量替换：含 id=更新；无 id=新增；缺失=软删除 */
export interface SkuMatrixItem extends SkuPayload {
  id?: string;
}

// ========================= 调用函数 =========================

export const productsApi = {
  list: (params: ProductListQuery) =>
    http.get<PageData<Product>>("/admin/product", params as unknown as Record<string, unknown>),
  detail: (id: string) => http.get<ProductDetail>(`/admin/product/${id}`),
  create: (data: ProductPayload) => http.post<{ id: string }>("/admin/product", data),
  update: (id: string, data: Partial<ProductPayload>) =>
    http.put<void>(`/admin/product/${id}`, data),
  remove: (id: string) => http.del<void>(`/admin/product/${id}`),
  setStatus: (id: string, status: number) =>
    http.patch<void>(`/admin/product/${id}/status`, { status }),

  // SKU
  listSkus: (productId: string) => http.get<ProductSku[]>(`/admin/product/${productId}/sku`),
  createSku: (productId: string, data: SkuPayload) =>
    http.post<{ id: string }>(`/admin/product/${productId}/sku`, data),
  updateSku: (productId: string, skuId: string, data: Partial<SkuPayload>) =>
    http.put<void>(`/admin/product/${productId}/sku/${skuId}`, data),
  removeSku: (productId: string, skuId: string) =>
    http.del<void>(`/admin/product/${productId}/sku/${skuId}`),

  /**
   * 批量替换 SKU 矩阵：传整个新矩阵，后端 diff 处理新增/更新/软删
   */
  replaceSkus: (productId: string, skus: SkuMatrixItem[]) =>
    http.put<{ total: number; removed: number; updated: number; created: number }>(
      `/admin/product/${productId}/skus`,
      { skus },
    ),

  // 兼容旧入口（mock）
  stocks: (params: PageQuery & { keyword?: string }) =>
    http.get<PageData<ProductStock>>("/stocks", params as unknown as Record<string, unknown>),
};

// ========================= Hooks =========================

export function useProductsQuery(params: MaybeRefOrGetter<ProductListQuery>) {
  return useQuery({
    queryKey: [...productKeys.lists(), params],
    queryFn: ({ signal }) =>
      http.get<PageData<Product>>(
        "/admin/product",
        toValue(params) as unknown as Record<string, unknown>,
        { signal },
      ),
    placeholderData: (prev) => prev,
  });
}

export function useProductDetailQuery(id: MaybeRefOrGetter<string | null>) {
  return useQuery({
    queryKey: [...productKeys.details(), id],
    queryFn: ({ signal }) =>
      http.get<ProductDetail>(`/admin/product/${toValue(id)}`, undefined, { signal }),
    enabled: () => !!toValue(id),
  });
}

export function useProductSkusQuery(productId: MaybeRefOrGetter<string | null>) {
  return useQuery({
    queryKey: ["products", "skus", productId],
    queryFn: ({ signal }) =>
      http.get<ProductSku[]>(`/admin/product/${toValue(productId)}/sku`, undefined, { signal }),
    enabled: () => !!toValue(productId),
  });
}

export function useStocksQuery(params: MaybeRefOrGetter<PageQuery & { keyword?: string }>) {
  return useQuery({
    queryKey: ["stocks", "list", params],
    queryFn: ({ signal }) =>
      http.get<PageData<ProductStock>>(
        "/stocks",
        toValue(params) as unknown as Record<string, unknown>,
        { signal },
      ),
    placeholderData: (prev) => prev,
  });
}

// 创建 / 更新 共用一个 mutation：无 id=创建，有 id=更新
export function useProductMutation() {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, { id?: string; data: ProductPayload | Partial<ProductPayload> }>({
    mutationFn: (vars) =>
      vars.id
        ? productsApi.update(vars.id, vars.data as Partial<ProductPayload>)
        : productsApi.create(vars.data as ProductPayload),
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

export function useProductStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; status: number }) =>
      productsApi.setStatus(vars.id, vars.status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useSkuMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    unknown,
    Error,
    { productId: string; skuId?: string; data: SkuPayload | Partial<SkuPayload> }
  >({
    mutationFn: (vars) =>
      vars.skuId
        ? productsApi.updateSku(vars.productId, vars.skuId, vars.data as Partial<SkuPayload>)
        : productsApi.createSku(vars.productId, vars.data as SkuPayload),
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({ queryKey: productKeys.skus(vars.productId) });
      void queryClient.invalidateQueries({ queryKey: productKeys.detail(vars.productId) });
    },
  });
}

export function useDeleteSkuMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { productId: string; skuId: string }) =>
      productsApi.removeSku(vars.productId, vars.skuId),
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({ queryKey: productKeys.skus(vars.productId) });
      void queryClient.invalidateQueries({ queryKey: productKeys.detail(vars.productId) });
    },
  });
}

/** 批量替换 SKU 矩阵（编辑抽屉保存按钮调用） */
export function useReplaceSkusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { productId: string; skus: SkuMatrixItem[] }) =>
      productsApi.replaceSkus(vars.productId, vars.skus),
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({ queryKey: productKeys.skus(vars.productId) });
      void queryClient.invalidateQueries({ queryKey: productKeys.detail(vars.productId) });
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}
