import type { Product, ProductCategory, ProductStock } from "@/types";
import { daysAgo } from "@/utils/format";

export const mockCategories: ProductCategory[] = [
  { id: "c1", name: "上衣", parentId: null, sort: 1, cover: "🌸", productCount: 28, createdAt: daysAgo(120) },
  { id: "c2", name: "T恤", parentId: "c1", sort: 1, cover: "👕", productCount: 12, createdAt: daysAgo(110) },
  { id: "c3", name: "衬衫", parentId: "c1", sort: 2, cover: "👚", productCount: 8, createdAt: daysAgo(105) },
  { id: "c4", name: "针织衫", parentId: "c1", sort: 3, cover: "🧶", productCount: 8, createdAt: daysAgo(100) },
  { id: "c5", name: "裙装", parentId: null, sort: 2, cover: "👗", productCount: 35, createdAt: daysAgo(120) },
  { id: "c6", name: "连衣裙", parentId: "c5", sort: 1, cover: "💃", productCount: 20, createdAt: daysAgo(115) },
  { id: "c7", name: "半身裙", parentId: "c5", sort: 2, cover: "🩱", productCount: 15, createdAt: daysAgo(110) },
  { id: "c8", name: "裤装", parentId: null, sort: 3, cover: "👖", productCount: 18, createdAt: daysAgo(120) },
  { id: "c9", name: "牛仔裤", parentId: "c8", sort: 1, cover: "👖", productCount: 10, createdAt: daysAgo(100) },
  { id: "c10", name: "休闲裤", parentId: "c8", sort: 2, cover: "🩳", productCount: 8, createdAt: daysAgo(95) },
  { id: "c11", name: "配饰", parentId: null, sort: 4, cover: "🎀", productCount: 22, createdAt: daysAgo(120) },
  { id: "c12", name: "发饰", parentId: "c11", sort: 1, cover: "🎀", productCount: 12, createdAt: daysAgo(90) },
  { id: "c13", name: "包包", parentId: "c11", sort: 2, cover: "👜", productCount: 10, createdAt: daysAgo(85) },
];

const productNames = [
  "草莓蕾丝连衣裙", "蜜桃泡泡袖衬衫", "奶油纱裙半身裙", "樱花刺绣T恤", "粉调针织开衫",
  "甜心牛仔短裤", "莓果蝴蝶结衬衫", "蓬蓬纱伞裙", "梦幻雪纺连衣裙", "可可棉麻衬衫",
  "甜美格纹半身裙", "云朵针织毛衣", "复古泡袖衬衫", "蕾丝拼接T恤", "波点连衣裙",
  "粉色高腰直筒裤", "纯欲背带裙", "草莓刺绣卫衣", "蝴蝶结发夹", "蕾丝头箍",
  "粉色单肩包", "心形钱包", "毛绒手提包", "珍珠耳钉", "可爱兔耳发夹",
];

// 仅在叶子分类(parentId !== null)中循环,避免越界与一级分类误关联
const leafCategories = mockCategories.filter((c) => c.parentId !== null);

export const mockProducts: Product[] = Array.from({ length: 86 }, (_, i) => {
  const idx = i % productNames.length;
  const cat = leafCategories[i % leafCategories.length]!;
  const statuses = ["online", "online", "online", "offline", "draft"] as const;
  return {
    id: `p${String(i + 1).padStart(4, "0")}`,
    name: productNames[idx]!,
    categoryId: cat.id,
    categoryName: cat.name,
    cover: cat.cover,
    price: 89 + (i % 12) * 20,
    originalPrice: 129 + (i % 12) * 30,
    stock: 50 + (i * 7) % 500,
    sales: i * 13 % 2000,
    status: statuses[i % statuses.length]!,
    tags: i % 3 === 0 ? ["新品"] : i % 5 === 0 ? ["热卖"] : i % 7 === 0 ? ["限时"] : [],
    createdAt: daysAgo(i * 2),
  };
});

const sizes = ["S", "M", "L", "XL"];
const colors = ["奶油白", "蜜桃粉", "草莓红", "深莓黑"];

export const mockStocks: ProductStock[] = mockProducts.slice(0, 30).flatMap((p, i) =>
  sizes.slice(0, 2 + (i % 3)).map((size, si) => ({
    id: `s${p.id}-${size}`,
    productId: p.id,
    productName: p.name,
    cover: p.cover,
    sku: `${p.id}-${size}-${si}`,
    size,
    color: colors[si % colors.length]!,
    stock: 10 + ((i * 5 + si * 7) % 200),
    safetyStock: 20,
    lastInboundAt: daysAgo(i + si),
  })),
);
