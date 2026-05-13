<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NInput,
  NInputNumber,
  NSpace,
  NTag,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockStocks } from "@/mocks/products";
import type { ProductStock } from "@/types";
import { formatDate, formatNumber } from "@/utils/format";

const message = useMessage();
const data = ref<ProductStock[]>([...mockStocks]);
const search = ref("");
const lowOnly = ref(false);

const filtered = computed(() =>
  data.value.filter((s) => {
    if (search.value && !s.productName.includes(search.value) && !s.sku.includes(search.value)) return false;
    if (lowOnly.value && s.stock >= s.safetyStock) return false;
    return true;
  }),
);

const lowCount = computed(() => data.value.filter((s) => s.stock < s.safetyStock).length);

function inbound(row: ProductStock) {
  message.info(`「${row.sku}」入库（演示）`);
}

function updateStock(row: ProductStock, value: number | null) {
  if (value === null) return;
  row.stock = value;
  message.success("库存已更新");
}

const columns: DataTableColumns<ProductStock> = [
  {
    title: "商品",
    key: "productName",
    minWidth: 220,
    render: (row) =>
      h("div", { class: "flex items-center gap-2" }, [
        h("span", { class: "text-2xl" }, row.cover),
        h("div", { class: "flex flex-col" }, [
          h("span", { class: "text-sm font-medium text-text-primary" }, row.productName),
          h("span", { class: "text-xs text-text-tertiary" }, row.sku),
        ]),
      ]),
  },
  { title: "尺码", key: "size", width: 80 },
  {
    title: "颜色",
    key: "color",
    width: 110,
    render: (row) => h(NTag, { size: "small", bordered: false }, () => row.color),
  },
  {
    title: "当前库存",
    key: "stock",
    width: 160,
    render: (row) =>
      h(NInputNumber, {
        value: row.stock,
        size: "small",
        min: 0,
        showButton: false,
        style: "width: 110px",
        onUpdateValue: (v: number | null) => updateStock(row, v),
      }),
  },
  { title: "安全库存", key: "safetyStock", width: 100, render: (row) => formatNumber(row.safetyStock) },
  {
    title: "状态",
    key: "status",
    width: 100,
    render: (row) =>
      row.stock < row.safetyStock
        ? h(NTag, { type: "error", size: "small", bordered: false }, () => "库存预警")
        : h(NTag, { type: "success", size: "small", bordered: false }, () => "充足"),
  },
  { title: "最近入库", key: "lastInboundAt", width: 130, render: (row) => formatDate(row.lastInboundAt) },
  {
    title: "操作",
    key: "actions",
    width: 100,
    fixed: "right",
    render: (row) =>
      h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => inbound(row) }, () => "入库"),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="库存管理" description="按 SKU 维度查看与调整库存,支持安全库存预警。">
      <template #extra>
        <NButton @click="message.info('批量入库（演示）')">批量入库</NButton>
        <NButton type="primary" @click="message.info('导出库存（演示）')">导出库存</NButton>
      </template>
    </PageHeader>

    <!-- 筛选 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput v-model:value="search" placeholder="商品名称 / SKU" clearable style="width: 240px" />
        <NButton :type="lowOnly ? 'primary' : 'default'" @click="lowOnly = !lowOnly">
          {{ lowOnly ? "✓ " : "" }}仅看库存预警
        </NButton>
        <span class="ml-2 text-sm">
          预警中 SKU:
          <span class="font-semibold text-red-600">{{ lowCount }}</span>
        </span>
      </NSpace>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: ProductStock) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 15 }"
        :scroll-x="1100"
      />
    </div>
  </section>
</template>
