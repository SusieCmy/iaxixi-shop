import type { Order, Refund } from "@/types";
import { daysAgo } from "@/utils/format";

const statuses = ["pending", "paid", "paid", "shipped", "shipped", "completed", "completed", "closed"] as const;
const userNames = ["林悦心", "陈思雨", "苏小棠", "周梨花", "白糖糖", "顾蜜桃", "陆樱桃", "夏奶昔", "唐草莓", "杨可可"];
const productPools = [
  ["草莓蕾丝连衣裙"],
  ["蜜桃泡泡袖衬衫", "甜心牛仔短裤"],
  ["奶油纱裙半身裙", "樱花刺绣T恤", "蝴蝶结发夹"],
  ["梦幻雪纺连衣裙"],
  ["粉调针织开衫", "甜美格纹半身裙"],
];
const payMethods = ["微信支付", "支付宝", "Apple Pay"];

export const mockOrders: Order[] = Array.from({ length: 120 }, (_, i) => {
  const status = statuses[i % statuses.length]!;
  const products = productPools[i % productPools.length]!;
  return {
    id: `o${String(i + 1).padStart(5, "0")}`,
    orderNo: `AOX${20260513}${String(i + 1).padStart(4, "0")}`,
    userId: `u${(i % userNames.length) + 1}`,
    userName: userNames[i % userNames.length]!,
    productNames: products,
    totalAmount: 89 + (i % 15) * 50 + 0.99,
    status,
    payMethod: payMethods[i % payMethods.length]!,
    shippingAddress: `北京市朝阳区 xx 路 ${i + 100} 号`,
    createdAt: daysAgo(i),
    paidAt: status === "pending" ? null : daysAgo(i - 0.1),
  };
});

const refundReasons = [
  "尺码不合适",
  "颜色与图片有色差",
  "商品质量问题",
  "未按时发货",
  "不想要了",
  "拍错了/重复下单",
];
const refundStatuses = ["applying", "applying", "approved", "refunded", "rejected"] as const;

export const mockRefunds: Refund[] = Array.from({ length: 38 }, (_, i) => ({
  id: `r${String(i + 1).padStart(4, "0")}`,
  orderNo: `AOX${20260513}${String(i + 200).padStart(4, "0")}`,
  userName: userNames[i % userNames.length]!,
  productName: productPools[i % productPools.length]![0]!,
  amount: 89 + (i % 10) * 50,
  reason: refundReasons[i % refundReasons.length]!,
  status: refundStatuses[i % refundStatuses.length]!,
  appliedAt: daysAgo(i),
}));
