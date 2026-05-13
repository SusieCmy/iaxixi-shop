// API 层统一出口
// 用法:
//   import { useProductsQuery, productsApi } from "@/api";
// 而不是从子路径导入

export * from "./types";
export { http, ApiError, setupHttpErrorReporter, setupAuthBridge } from "./http";
export { queryClient, vueQueryPluginOptions } from "./query-client";

// 业务模块
export * from "./modules/auth";
export * from "./modules/upload";
export * from "./modules/products";
export * from "./modules/categories";
export * from "./modules/spec-preset";
export * from "./modules/stock";
export * from "./modules/reviews";
export * from "./modules/orders";
export * from "./modules/users";
export * from "./modules/posts";
