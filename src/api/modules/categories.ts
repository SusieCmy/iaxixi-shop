// 商品分类 API + vue-query hooks
// - 路径：/admin/category/*
// - 用于后台管理：列表（含 productCount）、新增、编辑、删除

import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { http } from "../http";
import type { ProductCategory } from "@/types";

export const categoryKeys = {
  all: ["categories"] as const,
  list: () => [...categoryKeys.all, "list"] as const,
};

export interface CategoryPayload {
  name: string;
  nameKey: string;
  icon?: string;
  bgGradient?: string;
  sortOrder?: number;
}

export const categoriesApi = {
  list: () => http.get<ProductCategory[]>("/admin/category"),
  create: (data: CategoryPayload) => http.post<{ id: string }>("/admin/category", data),
  update: (id: string, data: Partial<CategoryPayload>) =>
    http.put<void>(`/admin/category/${id}`, data),
  remove: (id: string) => http.del<void>(`/admin/category/${id}`),
};

export function useCategoriesQuery() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: ({ signal }) =>
      http.get<ProductCategory[]>("/admin/category", undefined, { signal }),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, { id?: string; data: CategoryPayload | Partial<CategoryPayload> }>({
    mutationFn: (vars) =>
      vars.id
        ? categoriesApi.update(vars.id, vars.data as Partial<CategoryPayload>)
        : categoriesApi.create(vars.data as CategoryPayload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoriesApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });
}
