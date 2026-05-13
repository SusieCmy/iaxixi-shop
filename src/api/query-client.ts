// vue-query 客户端配置
// - staleTime 5min: 减少重复请求(后台数据相对稳定)
// - 关闭 refetchOnWindowFocus: 后台管理场景不需要切回标签自动刷新
// - retry 1: 网络抖动重试一次

import { QueryClient, type VueQueryPluginOptions } from "@tanstack/vue-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const vueQueryPluginOptions: VueQueryPluginOptions = {
  queryClient,
};
