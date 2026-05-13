// Mock 数据：商品/分类/库存
// - 已切换到真实后端后默认不会再走 mock（VITE_API_BASE_URL 已配）
// - 保留这份是为了 mock-server.ts 兜底能力，结构与 types/index.ts 对齐
import type { Product, ProductCategory, ProductStock } from "@/types";
import { daysAgo } from "@/utils/format";

export const mockCategories: ProductCategory[] = [
  { id: "c1", name: "上衣", nameKey: "home.category.tops", icon: "icon-tshirt", bgGradient: "", sortOrder: 1, productCount: 28, createdAt: daysAgo(120) },
  { id: "c2", name: "裙装", nameKey: "home.category.skirts", icon: "icon-dress", bgGradient: "", sortOrder: 2, productCount: 35, createdAt: daysAgo(120) },
  { id: "c3", name: "裤装", nameKey: "home.category.pants", icon: "icon-pants", bgGradient: "", sortOrder: 3, productCount: 18, createdAt: daysAgo(120) },
  { id: "c4", name: "配饰", nameKey: "home.category.accessories", icon: "icon-accessory", bgGradient: "", sortOrder: 4, productCount: 22, createdAt: daysAgo(120) },
];

const productNames = [
  "草莓蕾丝连衣裙", "蜜桃泡泡袖衬衫", "奶油纱裙半身裙", "樱花刺绣T恤", "粉调针织开衫",
  "甜心牛仔短裤", "莓果蝴蝶结衬衫", "蓬蓬纱伞裙", "梦幻雪纺连衣裙", "可可棉麻衬衫",
];

export const mockProducts: Product[] = Array.from({ length: 30 }, (_, i) => {
  const idx = i % productNames.length;
  const cat = mockCategories[i % mockCategories.length]!;
  return {
    id: `p${String(i + 1).padStart(4, "0")}`,
    name: productNames[idx]!,
    categoryId: cat.id,
    categoryName: cat.name,
    coverImage: "",
    price: 89 + (i % 12) * 20,
    originalPrice: 129 + (i % 12) * 30,
    stock: 50 + (i * 7) % 500,
    sales: (i * 13) % 2000,
    status: i % 5 === 0 ? 0 : 1,
    tags: i % 3 === 0 ? ["新品"] : i % 5 === 0 ? ["热卖"] : [],
    specOptions: [],
    createdAt: daysAgo(i * 2),
  };
});

const sizes = ["S", "M", "L", "XL"];
const colors = ["奶油白", "蜜桃粉", "草莓红", "深莓黑"];

export const mockStocks: ProductStock[] = mockProducts.slice(0, 20).flatMap((p, i) =>
  sizes.slice(0, 2 + (i % 3)).map((size, si) => ({
    id: `s${p.id}-${size}`,
    productId: p.id,
    productName: p.name,
    cover: "",
    sku: `${p.id}-${size}-${si}`,
    size,
    color: colors[si % colors.length]!,
    stock: 10 + ((i * 5 + si * 7) % 200),
    safetyStock: 20,
    lastInboundAt: daysAgo(i + si),
  })),
);
