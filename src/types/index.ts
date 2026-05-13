// 暧希曦电商后台 - 共享业务类型
// erasableSyntaxOnly 模式下不能用 enum,统一用字面量联合类型 + as const

// ========================= 通用 =========================

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PageResult<T> {
  list: T[];
  total: number;
}

// ========================= 商品 =========================

// 商品状态：后端用 0/1，前端展示用字面量
export const PRODUCT_STATUS = {
  online: "在售",
  offline: "下架",
  draft: "草稿",
} as const;
export type ProductStatus = keyof typeof PRODUCT_STATUS;

// 后端 status 数值 ↔ 前端字面量映射
export function productStatusFromCode(code: number): ProductStatus {
  return code === 1 ? "online" : "offline";
}
export function productStatusToCode(s: ProductStatus): number {
  return s === "online" ? 1 : 0;
}

export interface ProductCategory {
  id: string;
  name: string;
  nameKey: string;
  icon: string;
  bgGradient: string;
  sortOrder: number;
  productCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductSku {
  id: string;
  productId: string;
  skuName: string;
  skuCode: string;
  price: number;
  stock: number;
  image: string;
  attributes: Record<string, string>;
}

/** 商品规格维度定义：[{ name: '颜色', values: ['粉色','白色'] }] */
export interface SpecOption {
  name: string;
  values: string[];
}

// 列表项（精简）
export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  coverImage: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  sales: number;
  tags: string[];
  specOptions: SpecOption[];
  status: number; // 0=下架 1=上架
  createdAt: string;
}

// 详情（含 SKU、描述、图集）
export interface ProductDetail extends Product {
  description: string;
  images: string[];
  avgRating: number;
  reviewCount: number;
  updatedAt: string;
  skus: ProductSku[];
}

export interface ProductStock {
  id: string;
  productId: string;
  productName: string;
  cover: string;
  sku: string;
  size: string;
  color: string;
  stock: number;
  safetyStock: number;
  lastInboundAt: string;
}

// ========================= 订单 =========================

export const ORDER_STATUS = {
  pending: "待付款",
  paid: "待发货",
  shipped: "待收货",
  completed: "已完成",
  closed: "已关闭",
} as const;
export type OrderStatus = keyof typeof ORDER_STATUS;

export interface Order {
  id: string;
  orderNo: string;
  userId: string;
  userName: string;
  productNames: string[];
  totalAmount: number;
  status: OrderStatus;
  payMethod: string;
  shippingAddress: string;
  createdAt: string;
  paidAt: string | null;
}

export const REFUND_STATUS = {
  applying: "申请中",
  approved: "已同意",
  rejected: "已拒绝",
  refunded: "已退款",
} as const;
export type RefundStatus = keyof typeof REFUND_STATUS;

export interface Refund {
  id: string;
  orderNo: string;
  userName: string;
  productName: string;
  amount: number;
  reason: string;
  status: RefundStatus;
  appliedAt: string;
}

// ========================= 用户 =========================

export const USER_STATUS = {
  active: "正常",
  banned: "已封禁",
} as const;
export type UserStatus = keyof typeof USER_STATUS;

export interface AppUser {
  id: string;
  nickname: string;
  avatar: string;
  phone: string;
  level: string;
  points: number;
  orderCount: number;
  totalSpent: number;
  status: UserStatus;
  registeredAt: string;
}

export const POINT_TYPE = {
  earn: "获得",
  spend: "消耗",
} as const;
export type PointType = keyof typeof POINT_TYPE;

export interface PointRecord {
  id: string;
  userId: string;
  userName: string;
  type: PointType;
  amount: number;
  balance: number;
  source: string;
  createdAt: string;
}

// ========================= 营销 =========================

export const BANNER_STATUS = {
  online: "上线",
  offline: "下线",
} as const;
export type BannerStatus = keyof typeof BANNER_STATUS;

export interface Banner {
  id: string;
  title: string;
  cover: string;
  link: string;
  sort: number;
  status: BannerStatus;
  startAt: string;
  endAt: string;
}

export interface CheckinRule {
  day: number;
  points: number;
  isBonus: boolean;
}

export interface CheckinConfig {
  dailyBasePoints: number;
  enableContinuous: boolean;
  rules: CheckinRule[];
}

export const COUPON_TYPE = {
  amount: "满减券",
  discount: "折扣券",
} as const;
export type CouponType = keyof typeof COUPON_TYPE;

export const COUPON_STATUS = {
  active: "进行中",
  expired: "已过期",
  draft: "未发布",
} as const;
export type CouponStatus = keyof typeof COUPON_STATUS;

export interface Coupon {
  id: string;
  name: string;
  type: CouponType;
  value: number;
  threshold: number;
  total: number;
  claimed: number;
  used: number;
  status: CouponStatus;
  startAt: string;
  endAt: string;
}

// ========================= 内容 =========================

export const POST_STATUS = {
  published: "已发布",
  pending: "待审核",
  rejected: "已拒绝",
  hidden: "已隐藏",
} as const;
export type PostStatus = keyof typeof POST_STATUS;

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  cover: string;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
  status: PostStatus;
  publishedAt: string;
}

// ========================= 系统 =========================

export interface Role {
  id: string;
  name: string;
  code: string;
  description: string;
  permissions: string[];
  userCount: number;
  createdAt: string;
}

export interface DictionaryItem {
  id: string;
  groupCode: string;
  groupName: string;
  code: string;
  label: string;
  sort: number;
  enabled: boolean;
}

export interface OperationLog {
  id: string;
  operator: string;
  module: string;
  action: string;
  detail: string;
  ip: string;
  createdAt: string;
}

// ========================= 工作台 =========================

export const TODO_PRIORITY = {
  high: "高",
  medium: "中",
  low: "低",
} as const;
export type TodoPriority = keyof typeof TODO_PRIORITY;

export const TODO_STATUS = {
  pending: "待处理",
  done: "已完成",
} as const;
export type TodoStatus = keyof typeof TODO_STATUS;

export interface TodoItem {
  id: string;
  title: string;
  module: string;
  priority: TodoPriority;
  status: TodoStatus;
  dueAt: string;
  assignee: string;
}
