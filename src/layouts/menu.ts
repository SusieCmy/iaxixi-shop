import {
  AnalyticsOutline,
  AppsOutline,
  BookOutline,
  CartOutline,
  CashOutline,
  ChatbubblesOutline,
  CheckboxOutline,
  ColorPaletteOutline,
  CubeOutline,
  DesktopOutline,
  DocumentTextOutline,
  GiftOutline,
  HeartOutline,
  HomeOutline,
  ImagesOutline,
  KeyOutline,
  LayersOutline,
  MegaphoneOutline,
  PeopleOutline,
  PersonCircleOutline,
  PricetagOutline,
  PricetagsOutline,
  ReceiptOutline,
  RefreshCircleOutline,
  RibbonOutline,
  SettingsOutline,
  StarOutline,
} from "@vicons/ionicons5";
import type { Component } from "vue";

export interface AppMenuItem {
  /** 菜单项 key；以 `/` 开头视为路由 path，点击时会 router.push；否则只作分组 */
  key: string;
  label: string;
  icon?: Component;
  children?: AppMenuItem[];
}

// 暧希曦电商后台菜单 — 贴合 APP 已有功能反推 (home/square/cart/profile/signin/banner/points)
export const appMenu: AppMenuItem[] = [
  // 工作台
  {
    key: "workbench",
    label: "工作台",
    icon: DesktopOutline,
    children: [
      { key: "/", label: "首页", icon: HomeOutline },
      { key: "/workbench/dashboard", label: "数据看板", icon: AnalyticsOutline },
      { key: "/workbench/todo", label: "待办事项", icon: CheckboxOutline },
    ],
  },

  // 商品管理 — 对应 APP home 商品/分类
  {
    key: "product",
    label: "商品管理",
    icon: CubeOutline,
    children: [
      { key: "/product/list", label: "商品列表", icon: AppsOutline },
      { key: "/product/category", label: "商品分类", icon: LayersOutline },
      { key: "/product/stock", label: "库存管理", icon: ColorPaletteOutline },
      { key: "/product/review", label: "商品评价", icon: StarOutline },
    ],
  },

  // 订单管理 — 对应 APP cart 购物车下单
  {
    key: "order",
    label: "订单管理",
    icon: ReceiptOutline,
    children: [
      { key: "/order/list", label: "订单列表", icon: CartOutline },
      { key: "/order/refund", label: "售后/退款", icon: RefreshCircleOutline },
    ],
  },

  // 用户管理 — 对应 APP profile 个人中心/积分
  {
    key: "user",
    label: "用户管理",
    icon: PeopleOutline,
    children: [
      { key: "/user/list", label: "用户列表", icon: PersonCircleOutline },
      { key: "/user/points", label: "积分记录", icon: StarOutline },
    ],
  },

  // 营销中心 — 对应 APP 签到/Banner
  {
    key: "marketing",
    label: "营销中心",
    icon: MegaphoneOutline,
    children: [
      { key: "/marketing/banner", label: "Banner管理", icon: ImagesOutline },
      { key: "/marketing/checkin", label: "签到配置", icon: RibbonOutline },
      { key: "/marketing/coupon", label: "优惠券", icon: GiftOutline },
    ],
  },

  // 内容管理 — 对应 APP square 穿搭广场
  {
    key: "content",
    label: "内容管理",
    icon: HeartOutline,
    children: [
      { key: "/content/post", label: "穿搭广场", icon: ChatbubblesOutline },
    ],
  },

  // 系统管理
  {
    key: "system",
    label: "系统管理",
    icon: SettingsOutline,
    children: [
      { key: "/system/role", label: "角色权限", icon: KeyOutline },
      { key: "/system/dictionary", label: "数据字典", icon: BookOutline },
      { key: "/system/log", label: "操作日志", icon: DocumentTextOutline },
    ],
  },
];
