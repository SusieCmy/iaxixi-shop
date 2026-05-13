// 商品规格维度预设 API + vue-query hooks
// 全局共享的"颜色/尺码/鞋码"等可复用维度，用于新增商品时一键导入
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { http } from "../http";

export interface SpecPreset {
  id: string;
  name: string;
  values: string[];
  sortOrder: number;
}

export interface SpecPresetPayload {
  name: string;
  values: string[];
  sortOrder?: number;
}

export const specPresetKeys = {
  all: ["specPresets"] as const,
};

export const specPresetApi = {
  list: () => http.get<SpecPreset[]>("/admin/spec-preset"),
  create: (data: SpecPresetPayload) => http.post<{ id: string }>("/admin/spec-preset", data),
  update: (id: string, data: SpecPresetPayload) =>
    http.put<void>(`/admin/spec-preset/${id}`, data),
  remove: (id: string) => http.del<void>(`/admin/spec-preset/${id}`),
};

export function useSpecPresetsQuery() {
  return useQuery({
    queryKey: specPresetKeys.all,
    queryFn: ({ signal }) => http.get<SpecPreset[]>("/admin/spec-preset", undefined, { signal }),
    staleTime: 1000 * 60 * 10,
  });
}

export function useSpecPresetMutation() {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, { id?: string; data: SpecPresetPayload }>({
    mutationFn: (vars) =>
      vars.id ? specPresetApi.update(vars.id, vars.data) : specPresetApi.create(vars.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: specPresetKeys.all });
    },
  });
}

export function useDeleteSpecPresetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => specPresetApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: specPresetKeys.all });
    },
  });
}
