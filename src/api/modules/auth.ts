// 后台管理员鉴权 API
// 对接 iaxixi-nest 的 /admin/login、/admin/me

import { useMutation, useQuery } from "@tanstack/vue-query";
import { http } from "../http";

export interface AdminLoginPayload {
  username: string;
  password: string;
}

export interface AdminLoginResult {
  token: string;
  user: AdminUserInfo;
}

export interface AdminUserInfo {
  id: string;
  username: string;
  realName: string;
  avatar: string;
  role: string;
}

export interface AdminProfile extends AdminUserInfo {
  email: string | null;
  phone: string | null;
  lastLoginAt: string | null;
}

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

export const authApi = {
  login: (payload: AdminLoginPayload) => http.post<AdminLoginResult>("/admin/login", payload),
  me: () => http.get<AdminProfile>("/admin/me"),
};

/**
 * 登录 Mutation
 * - 业务侧自行处理 onSuccess（持久化 token、跳转路由），保持 hook 通用
 */
export function useLoginMutation() {
  return useMutation({
    mutationFn: (payload: AdminLoginPayload) => authApi.login(payload),
  });
}

/**
 * 当前管理员信息 Query
 * - enabled 由调用方控制（必须 token 就绪后再请求）
 */
export function useMeQuery(enabled: () => boolean) {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => http.get<AdminProfile>("/admin/me", undefined, { signal }),
    enabled,
    staleTime: 1000 * 60 * 10,
    retry: 0,
  });
}
