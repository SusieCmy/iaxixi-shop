import type { Banner, CheckinConfig, Coupon } from "@/types";
import { daysAgo } from "@/utils/format";

export const mockBanners: Banner[] = [
  {
    id: "b1",
    title: "春日新品 · 草莓主题季",
    cover: "🍓",
    link: "/category/c5",
    sort: 1,
    status: "online",
    startAt: daysAgo(15),
    endAt: daysAgo(-30),
  },
  {
    id: "b2",
    title: "情人节限定 · 双人闺蜜装",
    cover: "💝",
    link: "/category/c6",
    sort: 2,
    status: "online",
    startAt: daysAgo(7),
    endAt: daysAgo(-7),
  },
  {
    id: "b3",
    title: "积分翻倍周 · 签到得好礼",
    cover: "🎁",
    link: "/points",
    sort: 3,
    status: "online",
    startAt: daysAgo(3),
    endAt: daysAgo(-4),
  },
  {
    id: "b4",
    title: "夏日清凉特惠 · 满 200 减 30",
    cover: "🌺",
    link: "/coupon",
    sort: 4,
    status: "offline",
    startAt: daysAgo(60),
    endAt: daysAgo(30),
  },
  {
    id: "b5",
    title: "新人专享 · 首单立减 20",
    cover: "🎀",
    link: "/coupon",
    sort: 5,
    status: "online",
    startAt: daysAgo(90),
    endAt: daysAgo(-90),
  },
  {
    id: "b6",
    title: "周末闪购 · 5 折起",
    cover: "⚡",
    link: "/category/c1",
    sort: 6,
    status: "offline",
    startAt: daysAgo(45),
    endAt: daysAgo(40),
  },
];

export const mockCheckinConfig: CheckinConfig = {
  dailyBasePoints: 5,
  enableContinuous: true,
  rules: [
    { day: 1, points: 5, isBonus: false },
    { day: 3, points: 10, isBonus: true },
    { day: 7, points: 20, isBonus: true },
    { day: 15, points: 50, isBonus: true },
    { day: 30, points: 100, isBonus: true },
  ],
};

const couponNames = [
  "新人专享券", "满 200 减 30", "满 300 减 50", "满 500 减 100",
  "9 折优惠券", "8.5 折券", "8 折券",
  "母亲节满减", "周年庆 7 折", "情人节满减",
  "积分兑换 · 10 元券", "积分兑换 · 30 元券",
];

const couponStatuses = ["active", "active", "active", "expired", "draft"] as const;

export const mockCoupons: Coupon[] = couponNames.map((name, i) => {
  const isDiscount = name.includes("折");
  return {
    id: `cp${String(i + 1).padStart(3, "0")}`,
    name,
    type: isDiscount ? "discount" : "amount",
    value: isDiscount ? Number.parseFloat(name.match(/[\d.]+/)?.[0] ?? "0.9") : 30 + i * 20,
    threshold: isDiscount ? 0 : 200 + i * 100,
    total: 1000 + i * 500,
    claimed: Math.floor((1000 + i * 500) * 0.7),
    used: Math.floor((1000 + i * 500) * 0.4),
    status: couponStatuses[i % couponStatuses.length]!,
    startAt: daysAgo(30 - i * 2),
    endAt: daysAgo(-30 + i * 3),
  };
});
