import type { AppUser, PointRecord } from "@/types";
import { daysAgo } from "@/utils/format";

const nicknames = [
  "林悦心", "陈思雨", "苏小棠", "周梨花", "白糖糖", "顾蜜桃", "陆樱桃", "夏奶昔",
  "唐草莓", "杨可可", "宋甜橘", "韩茉莉", "曹布丁", "魏奶冻", "傅芋圆", "胡蜜桃",
  "蒋椰果", "邓奶酪", "沈杏仁", "彭可丽", "曾蓝莓", "袁柚子", "孔莓莓", "贺糖糖",
];

const avatars = ["🌸", "🍓", "🍑", "🍒", "🧁", "🍰", "🍭", "🍬"];
const levels = ["LV.1", "LV.2", "LV.3", "LV.4", "LV.5"];

export const mockUsers: AppUser[] = Array.from({ length: 80 }, (_, i) => ({
  id: `u${String(i + 1).padStart(4, "0")}`,
  nickname: nicknames[i % nicknames.length]!,
  avatar: avatars[i % avatars.length]!,
  phone: `138****${String(1000 + i).slice(-4)}`,
  level: levels[Math.min(Math.floor(i / 16), 4)]!,
  points: 50 + (i * 37) % 5000,
  orderCount: i % 25,
  totalSpent: (i % 25) * (89 + (i % 15) * 50),
  status: i % 20 === 19 ? "banned" : "active",
  registeredAt: daysAgo(i * 3),
}));

const earnSources = ["每日签到", "购物消费", "发布穿搭", "评论互动", "新人奖励", "活动赠送"];
const spendSources = ["兑换优惠券", "兑换小礼品", "下单抵扣"];

export const mockPointRecords: PointRecord[] = Array.from({ length: 150 }, (_, i) => {
  const isEarn = i % 3 !== 0;
  const user = mockUsers[i % mockUsers.length]!;
  const amount = isEarn ? 5 + (i % 10) * 5 : -(20 + (i % 5) * 30);
  return {
    id: `pt${String(i + 1).padStart(5, "0")}`,
    userId: user.id,
    userName: user.nickname,
    type: isEarn ? "earn" : "spend",
    amount,
    balance: 100 + (i * 23) % 3000,
    source: isEarn ? earnSources[i % earnSources.length]! : spendSources[i % spendSources.length]!,
    createdAt: daysAgo(i * 0.3),
  };
});
