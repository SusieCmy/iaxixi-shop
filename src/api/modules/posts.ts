import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";

import { http } from "../http";
import type { PageData, PageQuery } from "../types";
import type { CommunityPost, PostStatus } from "@/types";

export interface PostListQuery extends PageQuery {
  keyword?: string;
  status?: PostStatus;
}

export const postKeys = {
  all: ["posts"] as const,
  lists: () => [...postKeys.all, "list"] as const,
  list: (params: PostListQuery) => [...postKeys.lists(), params] as const,
};

export const postsApi = {
  list: (params: PostListQuery) =>
    http.get<PageData<CommunityPost>>("/posts", params as Record<string, unknown>),
  approve: (id: string) => http.post<CommunityPost>(`/posts/${id}/approve`),
  reject: (id: string) => http.post<CommunityPost>(`/posts/${id}/reject`),
  hide: (id: string) => http.post<CommunityPost>(`/posts/${id}/hide`),
};

export function usePostsQuery(params: MaybeRefOrGetter<PostListQuery>) {
  return useQuery({
    queryKey: [...postKeys.lists(), params],
    queryFn: ({ signal }) =>
      http.get<PageData<CommunityPost>>(
        "/posts",
        toValue(params) as Record<string, unknown>,
        { signal },
      ),
    placeholderData: (prev) => prev,
  });
}

type PostAction = "approve" | "reject" | "hide";

export function usePostActionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; action: PostAction }) => {
      const map = { approve: postsApi.approve, reject: postsApi.reject, hide: postsApi.hide };
      return map[vars.action](vars.id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
  });
}
