import type { CommunityPost } from "@/types";
import { daysAgo } from "@/utils/format";

const postContents = [
  "今天的穿搭灵感来了!草莓蕾丝裙搭配白色小皮鞋,清纯又甜美 💕",
  "周末约会 look 分享~粉调针织开衫真的很温柔,姐妹们冲!",
  "通勤也想可爱一点!这件衬衫的泡泡袖太戳我了 🌸",
  "新人首单买了这条纱裙,质感超出预期 ✨ 已经回购了第二件",
  "雨天也要美美的!长款防水靴 + 蓬蓬裙的搭配你们觉得如何?",
  "甜美风新手友好穿搭,蝴蝶结发饰真的可以提升一整个 level",
  "学院风的格纹半身裙永远不会过时,姐妹们快入手",
  "今年最爱的连衣裙没有之一!版型超绝,真的显瘦",
  "积分换了一张大额券,今天又收快递啦~品质真心棒",
  "签到第 21 天打卡!这条裤子穿了一个夏天也不褪色",
  "蝴蝶结小白鞋分享,搭什么裙子都很可爱 🎀",
  "想给上班族姐妹们推荐这件衬衫,既显气质又不会太严肃",
  "拍照效果真的太可了!这家的雪纺裙真的物超所值",
  "夏天的衣柜里怎么能少了一条小白裙!实拍图分享给大家",
  "周末闪购买到了心心念念的针织衫,质感真的绝绝子",
];
const authorAvatars = ["🌸", "🍓", "🍑", "🍒", "🧁", "🍰", "🍭"];
const tagPool = ["日常穿搭", "约会Look", "通勤风", "周末休闲", "校园风", "甜美风", "学院风", "夏日清凉"];
const statuses = ["published", "published", "published", "pending", "pending", "hidden", "rejected"] as const;
const authorNames = ["林悦心", "陈思雨", "苏小棠", "周梨花", "白糖糖", "顾蜜桃", "陆樱桃", "夏奶昔"];

export const mockPosts: CommunityPost[] = Array.from({ length: 60 }, (_, i) => ({
  id: `post${String(i + 1).padStart(4, "0")}`,
  authorId: `u${(i % authorNames.length) + 1}`,
  authorName: authorNames[i % authorNames.length]!,
  authorAvatar: authorAvatars[i % authorAvatars.length]!,
  cover: authorAvatars[(i + 2) % authorAvatars.length]!,
  content: postContents[i % postContents.length]!,
  tags: [tagPool[i % tagPool.length]!, tagPool[(i + 3) % tagPool.length]!],
  likes: (i * 17) % 5000,
  comments: (i * 7) % 800,
  status: statuses[i % statuses.length]!,
  publishedAt: daysAgo(i * 0.5),
}));
