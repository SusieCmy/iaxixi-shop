import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import { useUserStore } from "@/stores";

const routes: RouteRecordRaw[] = [
  // 登录页（不进主布局，不需要鉴权）
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/LoginView.vue"),
    meta: { title: "登录", standalone: true, public: true },
  },

  // 首页（默认入口 / 别名 /index 均指向欢迎页）
  {
    path: "/",
    name: "home",
    alias: "/index",
    component: () => import("@/views/HomeView.vue"),
    meta: { title: "首页" },
  },
  {
    path: "/workbench/dashboard",
    name: "workbench-dashboard",
    component: () => import("@/views/workbench/DashboardView.vue"),
    meta: { title: "数据看板" },
  },
  {
    path: "/workbench/todo",
    name: "workbench-todo",
    component: () => import("@/views/workbench/TodoView.vue"),
    meta: { title: "待办事项" },
  },

  // 商品管理
  {
    path: "/product/list",
    name: "product-list",
    component: () => import("@/views/product/ProductListView.vue"),
    meta: { title: "商品列表" },
  },
  {
    path: "/product/category",
    name: "product-category",
    component: () => import("@/views/product/CategoryView.vue"),
    meta: { title: "商品分类" },
  },
  {
    path: "/product/stock",
    name: "product-stock",
    component: () => import("@/views/product/StockView.vue"),
    meta: { title: "库存管理" },
  },
  {
    path: "/product/review",
    name: "product-review",
    component: () => import("@/views/product/ReviewView.vue"),
    meta: { title: "商品评价" },
  },

  // 订单管理
  {
    path: "/order/list",
    name: "order-list",
    component: () => import("@/views/order/OrderListView.vue"),
    meta: { title: "订单列表" },
  },
  {
    path: "/order/refund",
    name: "order-refund",
    component: () => import("@/views/order/RefundView.vue"),
    meta: { title: "售后/退款" },
  },

  // 用户管理
  {
    path: "/user/list",
    name: "user-list",
    component: () => import("@/views/user/UserListView.vue"),
    meta: { title: "用户列表" },
  },
  {
    path: "/user/points",
    name: "user-points",
    component: () => import("@/views/user/PointsView.vue"),
    meta: { title: "积分记录" },
  },

  // 营销中心
  {
    path: "/marketing/banner",
    name: "marketing-banner",
    component: () => import("@/views/marketing/BannerView.vue"),
    meta: { title: "Banner管理" },
  },
  {
    path: "/marketing/checkin",
    name: "marketing-checkin",
    component: () => import("@/views/marketing/CheckinView.vue"),
    meta: { title: "签到配置" },
  },
  {
    path: "/marketing/coupon",
    name: "marketing-coupon",
    component: () => import("@/views/marketing/CouponView.vue"),
    meta: { title: "优惠券" },
  },

  // 内容管理
  {
    path: "/content/post",
    name: "content-post",
    component: () => import("@/views/content/PostView.vue"),
    meta: { title: "穿搭广场" },
  },

  // 系统管理
  {
    path: "/system/role",
    name: "system-role",
    component: () => import("@/views/system/RoleView.vue"),
    meta: { title: "角色权限" },
  },
  {
    path: "/system/dictionary",
    name: "system-dictionary",
    component: () => import("@/views/system/DictionaryView.vue"),
    meta: { title: "数据字典" },
  },
  {
    path: "/system/log",
    name: "system-log",
    component: () => import("@/views/system/LogView.vue"),
    meta: { title: "操作日志" },
  },

  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("@/views/NotFoundView.vue"),
    meta: { title: "页面不存在" },
  },
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// 全局守卫：未登录访问受保护页面 -> 跳转 /login；已登录访问 /login -> 跳首页
router.beforeEach((to) => {
  const isPublic = to.meta?.public === true;
  const hasToken = !!useUserStore().token;

  if (!isPublic && !hasToken) {
    return {
      name: "login",
      query: to.fullPath && to.fullPath !== "/" ? { redirect: to.fullPath } : undefined,
    };
  }

  if (to.name === "login" && hasToken) {
    return { path: "/" };
  }

  return true;
});

router.afterEach((to) => {
  const title = to.meta?.title as string | undefined;
  document.title = title ? `${title} - 暧希曦后台` : "暧希曦后台";
});

export default router;
