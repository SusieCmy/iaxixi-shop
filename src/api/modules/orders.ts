import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";

import { http } from "../http";
import type { PageData, PageQuery } from "../types";
import type { Order, OrderStatus, Refund, RefundStatus } from "@/types";

export interface OrderListQuery extends PageQuery {
  keyword?: string;
  status?: OrderStatus;
}

export interface RefundListQuery extends PageQuery {
  keyword?: string;
  status?: RefundStatus;
}

export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params: OrderListQuery) => [...orderKeys.lists(), params] as const,
};

export const refundKeys = {
  all: ["refunds"] as const,
  lists: () => [...refundKeys.all, "list"] as const,
  list: (params: RefundListQuery) => [...refundKeys.lists(), params] as const,
};

export const ordersApi = {
  list: (params: OrderListQuery) =>
    http.get<PageData<Order>>("/orders", params as Record<string, unknown>),
  ship: (id: string) => http.post<Order>(`/orders/${id}/ship`),

  refunds: (params: RefundListQuery) =>
    http.get<PageData<Refund>>("/refunds", params as Record<string, unknown>),
  approveRefund: (id: string) => http.post<Refund>(`/refunds/${id}/approve`),
  rejectRefund: (id: string) => http.post<Refund>(`/refunds/${id}/reject`),
};

export function useOrdersQuery(params: MaybeRefOrGetter<OrderListQuery>) {
  return useQuery({
    queryKey: [...orderKeys.lists(), params],
    queryFn: ({ signal }) =>
      http.get<PageData<Order>>("/orders", toValue(params) as Record<string, unknown>, { signal }),
    placeholderData: (prev) => prev,
  });
}

export function useRefundsQuery(params: MaybeRefOrGetter<RefundListQuery>) {
  return useQuery({
    queryKey: [...refundKeys.lists(), params],
    queryFn: ({ signal }) =>
      http.get<PageData<Refund>>("/refunds", toValue(params) as Record<string, unknown>, { signal }),
    placeholderData: (prev) => prev,
  });
}

export function useShipOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => ordersApi.ship(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useApproveRefundMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => ordersApi.approveRefund(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: refundKeys.all });
    },
  });
}

export function useRejectRefundMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => ordersApi.rejectRefund(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: refundKeys.all });
    },
  });
}
