// 暧希曦品牌主题 - 单一真相源
// 设计规范来源: uView-Pro-Starter/theme.md (草莓奶油日间模式)
// 命名约定:
//   - JS/TS 引用: 用 BRAND.* 常量
//   - HTML/CSS 引用: 用 tailwind class `bg-brand-500` / `text-rose-anchor` 等
//   - Naive UI 组件: 自动通过 naiveThemeOverrides 接入

import type { GlobalThemeOverrides } from "naive-ui";

// ========================= 品牌色常量 =========================

export const BRAND = {
  // 草莓红主色 (品牌锚点,跨日夜模式不变)
  primary: "#C45070",
  primaryHover: "#D06080",
  primaryPressed: "#A03A55",
  primaryDisabled: "#E8B8C0",

  // 粉色层次
  cream: "#FDF0F0", // 奶油白粉 - 页面底色
  roseSoft: "#F9E4E6", // 雾粉面 - 卡片/输入框
  roseHighlight: "#F9C0C8", // 草莓粉 - 图片区/高亮
  rosePeach: "#FADADD", // 蜜桃粉 - 标签选中
  roseSakura: "#F5E8EC", // 樱花面 - 未选中底色
  roseBorder: "#E8C8D0", // 玫瑰灰 - 分割线
  roseInput: "#F9E4E6", // 输入框背景

  // 锚色 (深莓黑系)
  anchor: "#3A1A22", // 主文字/Banner底

  // 文字层级
  textPrimary: "#3A1A22",
  textSecondary: "#B07080",
  textTertiary: "#D4A0B0",
  textInverse: "#FDF0F0",

  // 状态色 (与 APP 端 uview-pro.theme.ts 对齐)
  success: "#4CAF7F",
  warning: "#F0A040",
  error: "#E74C3C",
  info: "#B07080",
} as const;

// ========================= Naive UI 主题覆盖 =========================

export const naiveThemeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: BRAND.primary,
    primaryColorHover: BRAND.primaryHover,
    primaryColorPressed: BRAND.primaryPressed,
    primaryColorSuppl: BRAND.primary,

    infoColor: BRAND.info,
    infoColorHover: "#A36678",
    infoColorPressed: "#8A5566",
    infoColorSuppl: BRAND.info,

    successColor: BRAND.success,
    successColorHover: "#5BC290",
    successColorPressed: "#3A8B62",
    successColorSuppl: BRAND.success,

    warningColor: BRAND.warning,
    warningColorHover: "#F5B85E",
    warningColorPressed: "#C48030",
    warningColorSuppl: BRAND.warning,

    errorColor: BRAND.error,
    errorColorHover: "#F26456",
    errorColorPressed: "#B83A2D",
    errorColorSuppl: BRAND.error,

    // 文字色
    textColorBase: BRAND.textPrimary,
    textColor1: BRAND.textPrimary,
    textColor2: "#4A2530",
    textColor3: BRAND.textSecondary,

    // 边框
    borderColor: BRAND.roseBorder,
    dividerColor: BRAND.roseBorder,

    // 字体
    fontFamily:
      '"PingFang SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },

  Button: {
    textColorPrimary: BRAND.textInverse,
    textColorHoverPrimary: BRAND.textInverse,
    textColorPressedPrimary: BRAND.textInverse,
    textColorFocusPrimary: BRAND.textInverse,
  },

  Tag: {
    colorPrimary: BRAND.rosePeach,
    textColorPrimary: BRAND.primary,
    borderPrimary: `1px solid ${BRAND.roseHighlight}`,
  },

  Progress: {
    fillColor: BRAND.primary,
    railColor: BRAND.roseSoft,
  },

  Switch: {
    railColorActive: BRAND.primary,
    loadingColor: BRAND.primary,
  },

  Tabs: {
    tabTextColorActiveLine: BRAND.primary,
    tabTextColorHoverLine: BRAND.primaryHover,
    barColor: BRAND.primary,
  },

  Menu: {
    itemTextColorActive: BRAND.primary,
    itemTextColorActiveHover: BRAND.primary,
    itemTextColorChildActive: BRAND.primary,
    itemTextColorChildActiveHover: BRAND.primary,
    itemIconColorActive: BRAND.primary,
    itemIconColorActiveHover: BRAND.primary,
    itemIconColorChildActive: BRAND.primary,
    itemIconColorChildActiveHover: BRAND.primary,
    itemColorActive: BRAND.roseSakura,
    itemColorActiveHover: BRAND.roseSakura,
    arrowColorActive: BRAND.primary,
    arrowColorChildActive: BRAND.primary,
  },

  Breadcrumb: {
    itemTextColorHover: BRAND.primary,
    itemTextColorPressed: BRAND.primaryPressed,
    itemTextColorActive: BRAND.primary,
  },

  DataTable: {
    thColor: BRAND.cream,
    thTextColor: BRAND.textPrimary,
    borderColor: BRAND.roseBorder,
    tdColorHover: BRAND.roseSoft,
  },

  Card: {
    titleTextColor: BRAND.textPrimary,
    borderColor: BRAND.roseBorder,
  },
};
