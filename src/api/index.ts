// API 层统一出口
// 用法:
//   import { useProductsQuery, productsApi } from "@/api";
// 而不是从子路径导入

export * from "./types";
export { http, ApiError, setupHttpErrorReporter } from "./http";
export { queryClient, vueQueryPluginOptions } from "./query-client";

// 业务模块
export * from "./modules/products";
export * from "./modules/orders";
export * from "./modules/users";
export * from "./modules/posts";
