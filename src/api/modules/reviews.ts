// 商品评价 API + vue-query hooks
// - 后台列表、隐显、回复、删除、重算
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import { http } from "../http";
import type { PageData, PageQuery } from "../types";

export interface ReviewItem {
  id: string;
  productId: string;
  productName: string;
  productCover: string;
  skuId: string | null;
  orderId: string;
  rating: number;
  content: string;
  images: string[];
  isAnonymous: boolean;
  reply: string;
  replyAt: string | null;
  status: number; // 0=隐藏 1=显示
  user: { id: string; nickname: string; avatar: string };
  createdAt: string;
}

export interface ReviewListQuery extends PageQuery {
  productId?: string;
  userId?: string;
  rating?: number;
  status?: number;
  keyword?: string;
  hasImage?: number;
}

export const reviewKeys = {
  all: ["reviews"] as const,
  list: (params: ReviewListQuery) => [...reviewKeys.all, "list", params] as const,
};

export const reviewsApi = {
  list: (params: ReviewListQuery) =>
    http.get<PageData<ReviewItem>>("/admin/review", params as unknown as Record<string, unknown>),
  reply: (id: string, reply: string) =>
    http.post<void>(`/admin/review/${id}/reply`, { reply }),
  setStatus: (id: string, status: number) =>
    http.patch<void>(`/admin/review/${id}/status`, { status }),
  remove: (id: string) => http.del<void>(`/admin/review/${id}`),
  recalc: (productId: string) =>
    http.post<void>(`/admin/review/recalc/${productId}`),
};

export function useReviewsQuery(params: MaybeRefOrGetter<ReviewListQuery>) {
  return useQuery({
    queryKey: [...reviewKeys.all, "list", params],
    queryFn: ({ signal }) =>
      http.get<PageData<ReviewItem>>(
        "/admin/review",
        toValue(params) as unknown as Record<string, unknown>,
        { signal },
      ),
    placeholderData: (prev) => prev,
  });
}

export function useReviewReplyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; reply: string }) => reviewsApi.reply(vars.id, vars.reply),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

export function useReviewStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; status: number }) =>
      reviewsApi.setStatus(vars.id, vars.status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

export function useDeleteReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reviewsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

export function useRecalcReviewMutation() {
  return useMutation({
    mutationFn: (productId: string) => reviewsApi.recalc(productId),
  });
}
