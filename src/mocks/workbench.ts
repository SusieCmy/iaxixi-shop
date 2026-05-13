import type { TodoItem } from "@/types";
import { daysAgo } from "@/utils/format";

const todoTitles = [
  "审核 8 条待发布的穿搭内容",
  "处理 3 笔申请中的退款工单",
  "确认本周营销 Banner 上线计划",
  "补齐 5 件商品的尺码信息",
  "回复用户咨询 (会话 #237)",
  "审核新增的 12 张签到日历图",
  "复核昨日订单的发货状态",
  "导出本周积分发放报表",
  "更新优惠券「周末闪购」库存",
  "巡检穿搭广场举报内容",
];

const modules = ["内容管理", "订单管理", "营销中心", "商品管理", "用户管理"];
const priorities = ["high", "medium", "low"] as const;
const statuses = ["pending", "pending", "pending", "done", "done"] as const;
const assignees = ["运营-小琪", "客服-茉莉", "运营-阿可", "内容-小希"];

export const mockTodos: TodoItem[] = todoTitles.map((title, i) => ({
  id: `todo${String(i + 1).padStart(3, "0")}`,
  title,
  module: modules[i % modules.length]!,
  priority: priorities[i % priorities.length]!,
  status: statuses[i % statuses.length]!,
  dueAt: daysAgo(-(i % 5)),
  assignee: assignees[i % assignees.length]!,
}));

export interface DashboardStats {
  label: string;
  value: string;
  delta: number;
  hint: string;
}

export const mockDashboardStats: DashboardStats[] = [
  { label: "今日 GMV", value: "¥48,290", delta: 12.5, hint: "对比昨日" },
  { label: "今日订单数", value: "186", delta: 8.3, hint: "对比昨日" },
  { label: "新增用户", value: "37", delta: -3.2, hint: "对比昨日" },
  { label: "广场发帖数", value: "24", delta: 18.7, hint: "对比昨日" },
  { label: "签到打卡数", value: "1,284", delta: 4.1, hint: "对比昨日" },
  { label: "待处理工单", value: "12", delta: -25.0, hint: "对比昨日" },
];

export interface TrendItem {
  label: string;
  current: number;
  target: number;
  unit: string;
}

export const mockTrends: TrendItem[] = [
  { label: "本月销售额", current: 1024380, target: 1500000, unit: "¥" },
  { label: "本月新增用户", current: 1086, target: 1500, unit: "人" },
  { label: "本月发帖数", current: 458, target: 800, unit: "条" },
  { label: "本月签到", current: 32184, target: 40000, unit: "次" },
];

export interface HotProductItem {
  rank: number;
  name: string;
  sales: number;
  amount: number;
}

export const mockHotProducts: HotProductItem[] = [
  { rank: 1, name: "草莓蕾丝连衣裙", sales: 1284, amount: 256800 },
  { rank: 2, name: "蜜桃泡泡袖衬衫", sales: 986, amount: 138040 },
  { rank: 3, name: "奶油纱裙半身裙", sales: 762, amount: 99060 },
  { rank: 4, name: "粉调针织开衫", sales: 654, amount: 117720 },
  { rank: 5, name: "甜心牛仔短裤", sales: 521, amount: 41680 },
  { rank: 6, name: "梦幻雪纺连衣裙", sales: 487, amount: 121750 },
];
