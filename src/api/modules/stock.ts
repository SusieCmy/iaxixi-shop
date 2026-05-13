// 库存 API + vue-query hooks
// - 列表（按 SKU 粒度）
// - 流水（变动历史）
// - 入库/出库/盘点调整
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import { http } from "../http";
import type { PageData, PageQuery } from "../types";

export type StockChangeType =
  | "inbound"
  | "outbound"
  | "adjust"
  | "order_deduct"
  | "order_revert";

export interface StockItem {
  skuId: string;
  productId: string;
  productName: string;
  coverImage: string;
  skuName: string;
  skuCode: string;
  stock: number;
  productStatus: number;
  lowStock: boolean;
}

export interface StockLog {
  id: string;
  productId: string;
  skuId: string | null;
  changeType: StockChangeType;
  delta: number;
  beforeStock: number;
  afterStock: number;
  reason: string;
  operatorName: string;
  refOrderId: string | null;
  createdAt: string;
}

export interface StockListQuery extends PageQuery {
  keyword?: string;
  lowStock?: number; // 1=仅看低库存
  threshold?: number;
}

export interface StockLogQuery extends PageQuery {
  productId?: string;
  skuId?: string;
  changeType?: StockChangeType;
}

export interface StockAdjustPayload {
  productId: string;
  skuId?: string | null;
  changeType: "inbound" | "outbound" | "adjust";
  amount: number;
  reason?: string;
}

export const stockKeys = {
  all: ["stock"] as const,
  list: (params: StockListQuery) => [...stockKeys.all, "list", params] as const,
  logs: (params: StockLogQuery) => [...stockKeys.all, "logs", params] as const,
};

export const stockApi = {
  list: (params: StockListQuery) =>
    http.get<PageData<StockItem>>("/admin/stock", params as unknown as Record<string, unknown>),
  logs: (params: StockLogQuery) =>
    http.get<PageData<StockLog>>("/admin/stock/log", params as unknown as Record<string, unknown>),
  adjust: (payload: StockAdjustPayload) =>
    http.post<{ id: string; before: number; after: number; delta: number }>(
      "/admin/stock/adjust",
      payload,
    ),
};

export function useStockListQuery(params: MaybeRefOrGetter<StockListQuery>) {
  return useQuery({
    queryKey: [...stockKeys.all, "list", params],
    queryFn: ({ signal }) =>
      http.get<PageData<StockItem>>(
        "/admin/stock",
        toValue(params) as unknown as Record<string, unknown>,
        { signal },
      ),
    placeholderData: (prev) => prev,
  });
}

export function useStockLogsQuery(params: MaybeRefOrGetter<StockLogQuery>) {
  return useQuery({
    queryKey: [...stockKeys.all, "logs", params],
    queryFn: ({ signal }) =>
      http.get<PageData<StockLog>>(
        "/admin/stock/log",
        toValue(params) as unknown as Record<string, unknown>,
        { signal },
      ),
    placeholderData: (prev) => prev,
  });
}

export function useStockAdjustMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: StockAdjustPayload) => stockApi.adjust(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: stockKeys.all });
      // 商品列表/详情中的 stock 字段也会变，一并失效
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
