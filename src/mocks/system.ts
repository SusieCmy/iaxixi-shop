import type { DictionaryItem, OperationLog, Role } from "@/types";
import { daysAgo } from "@/utils/format";

export const mockRoles: Role[] = [
  {
    id: "role-001",
    name: "超级管理员",
    code: "super_admin",
    description: "拥有系统全部权限,谨慎授予",
    permissions: ["*"],
    userCount: 2,
    createdAt: daysAgo(180),
  },
  {
    id: "role-002",
    name: "运营",
    code: "operation",
    description: "可管理商品、订单、营销活动",
    permissions: ["product:*", "order:*", "marketing:*", "content:*"],
    userCount: 8,
    createdAt: daysAgo(150),
  },
  {
    id: "role-003",
    name: "客服",
    code: "service",
    description: "可处理订单、退款与用户咨询",
    permissions: ["order:list", "order:refund", "user:list"],
    userCount: 12,
    createdAt: daysAgo(120),
  },
  {
    id: "role-004",
    name: "财务",
    code: "finance",
    description: "可查看订单与财务数据",
    permissions: ["order:list", "dashboard:view"],
    userCount: 3,
    createdAt: daysAgo(100),
  },
  {
    id: "role-005",
    name: "内容审核",
    code: "content_audit",
    description: "审核穿搭广场内容",
    permissions: ["content:*"],
    userCount: 4,
    createdAt: daysAgo(80),
  },
  {
    id: "role-006",
    name: "数据分析",
    code: "analyst",
    description: "查看数据看板与导出报表",
    permissions: ["dashboard:view", "report:export"],
    userCount: 2,
    createdAt: daysAgo(60),
  },
];

const dictionaryGroups = [
  { groupCode: "order_status", groupName: "订单状态", items: [
    { code: "pending", label: "待付款" },
    { code: "paid", label: "待发货" },
    { code: "shipped", label: "待收货" },
    { code: "completed", label: "已完成" },
    { code: "closed", label: "已关闭" },
  ] },
  { groupCode: "refund_reason", groupName: "退款原因", items: [
    { code: "size", label: "尺码不合适" },
    { code: "color", label: "色差" },
    { code: "quality", label: "质量问题" },
    { code: "ship", label: "未按时发货" },
    { code: "no_need", label: "不想要了" },
  ] },
  { groupCode: "user_level", groupName: "用户等级", items: [
    { code: "lv1", label: "LV.1 新粉" },
    { code: "lv2", label: "LV.2 草莓" },
    { code: "lv3", label: "LV.3 蜜桃" },
    { code: "lv4", label: "LV.4 莓宝" },
    { code: "lv5", label: "LV.5 莓后" },
  ] },
  { groupCode: "post_tag", groupName: "穿搭标签", items: [
    { code: "daily", label: "日常穿搭" },
    { code: "date", label: "约会Look" },
    { code: "office", label: "通勤风" },
    { code: "weekend", label: "周末休闲" },
  ] },
];

export const mockDictionaries: DictionaryItem[] = dictionaryGroups.flatMap((group) =>
  group.items.map((item, idx) => ({
    id: `${group.groupCode}_${item.code}`,
    groupCode: group.groupCode,
    groupName: group.groupName,
    code: item.code,
    label: item.label,
    sort: idx + 1,
    enabled: true,
  })),
);

const modules = ["商品管理", "订单管理", "用户管理", "营销中心", "内容管理", "系统管理"];
const actions = ["创建", "编辑", "删除", "上架", "下架", "审核通过", "审核拒绝", "退款", "登录"];
const operators = ["admin", "运营-小琪", "客服-茉莉", "财务-雯雯", "运营-阿可"];

export const mockLogs: OperationLog[] = Array.from({ length: 100 }, (_, i) => ({
  id: `log${String(i + 1).padStart(5, "0")}`,
  operator: operators[i % operators.length]!,
  module: modules[i % modules.length]!,
  action: actions[i % actions.length]!,
  detail: `${actions[i % actions.length]!}了 ${modules[i % modules.length]!} 的数据(ID: ${1000 + i})`,
  ip: `192.168.${(i * 3) % 255}.${(i * 7) % 255}`,
  createdAt: daysAgo(i * 0.1),
}));
