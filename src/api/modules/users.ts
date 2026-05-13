import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";

import { http } from "../http";
import type { PageData, PageQuery } from "../types";
import type { AppUser, PointRecord, PointType, UserStatus } from "@/types";

export interface UserListQuery extends PageQuery {
  keyword?: string;
  level?: string;
  status?: UserStatus;
}

export interface PointListQuery extends PageQuery {
  keyword?: string;
  type?: PointType;
}

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (params: UserListQuery) => [...userKeys.lists(), params] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

export const pointKeys = {
  all: ["points"] as const,
  list: (params: PointListQuery) => [...pointKeys.all, "list", params] as const,
};

export const usersApi = {
  list: (params: UserListQuery) =>
    http.get<PageData<AppUser>>("/users", params as Record<string, unknown>),
  detail: (id: string) => http.get<AppUser>(`/users/${id}`),
  ban: (id: string) => http.post<AppUser>(`/users/${id}/ban`),
  unban: (id: string) => http.post<AppUser>(`/users/${id}/unban`),
  adjustPoints: (id: string, amount: number, reason: string) =>
    http.post<AppUser>(`/users/${id}/adjust-points`, { amount, reason }),

  points: (params: PointListQuery) =>
    http.get<PageData<PointRecord>>("/points", params as Record<string, unknown>),
};

export function useUsersQuery(params: MaybeRefOrGetter<UserListQuery>) {
  return useQuery({
    queryKey: [...userKeys.lists(), params],
    queryFn: ({ signal }) =>
      http.get<PageData<AppUser>>("/users", toValue(params) as Record<string, unknown>, { signal }),
    placeholderData: (prev) => prev,
  });
}

export function usePointsQuery(params: MaybeRefOrGetter<PointListQuery>) {
  return useQuery({
    queryKey: [...pointKeys.all, "list", params],
    queryFn: ({ signal }) =>
      http.get<PageData<PointRecord>>("/points", toValue(params) as Record<string, unknown>, { signal }),
    placeholderData: (prev) => prev,
  });
}

export function useToggleBanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; ban: boolean }) =>
      vars.ban ? usersApi.ban(vars.id) : usersApi.unban(vars.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}
