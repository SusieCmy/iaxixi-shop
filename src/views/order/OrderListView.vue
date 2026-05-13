<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NBadge,
  NButton,
  NDataTable,
  NDatePicker,
  NInput,
  NSpace,
  NTabs,
  NTab,
  NTag,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockOrders } from "@/mocks/orders";
import { ORDER_STATUS, type Order, type OrderStatus } from "@/types";
import { formatDateTime, formatMoney } from "@/utils/format";

const message = useMessage();
const data = ref<Order[]>([...mockOrders]);

type TabKey = "all" | OrderStatus;
const activeTab = ref<TabKey>("all");
const search = ref("");
const dateRange = ref<[number, number] | null>(null);

const counts = computed(() => {
  const map: Record<TabKey, number> = {
    all: data.value.length,
    pending: 0,
    paid: 0,
    shipped: 0,
    completed: 0,
    closed: 0,
  };
  data.value.forEach((o) => {
    map[o.status]++;
  });
  return map;
});

const filtered = computed(() =>
  data.value.filter((o) => {
    if (activeTab.value !== "all" && o.status !== activeTab.value) return false;
    if (search.value && !o.orderNo.includes(search.value) && !o.userName.includes(search.value)) return false;
    if (dateRange.value) {
      const ts = new Date(o.createdAt).getTime();
      if (ts < dateRange.value[0] || ts > dateRange.value[1]) return false;
    }
    return true;
  }),
);

function shipOrder(row: Order) {
  row.status = "shipped";
  message.success(`订单 ${row.orderNo} 已发货`);
}

const statusType: Record<OrderStatus, "default" | "warning" | "info" | "success" | "error"> = {
  pending: "warning",
  paid: "info",
  shipped: "info",
  completed: "success",
  closed: "default",
};

const columns: DataTableColumns<Order> = [
  { title: "订单号", key: "orderNo", width: 180 },
  { title: "客户", key: "userName", width: 100 },
  {
    title: "商品",
    key: "productNames",
    minWidth: 240,
    render: (row) =>
      h("div", { class: "flex flex-col gap-0.5" }, row.productNames.map((p) => h("span", { class: "text-xs" }, `· ${p}`))),
  },
  { title: "金额", key: "totalAmount", width: 110, render: (row) => formatMoney(row.totalAmount) },
  { title: "支付", key: "payMethod", width: 110 },
  {
    title: "状态",
    key: "status",
    width: 100,
    render: (row) => h(NTag, { type: statusType[row.status], size: "small", bordered: false }, () => ORDER_STATUS[row.status]),
  },
  { title: "下单时间", key: "createdAt", width: 160, render: (row) => formatDateTime(row.createdAt) },
  {
    title: "操作",
    key: "actions",
    width: 180,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info(`查看 ${row.orderNo}（演示）`) }, () => "详情"),
        row.status === "paid"
          ? h(NButton, { size: "tiny", text: true, type: "success", onClick: () => shipOrder(row) }, () => "发货")
          : null,
        row.status === "pending"
          ? h(NButton, { size: "tiny", text: true, type: "warning", onClick: () => message.info("催付（演示）") }, () => "催付")
          : null,
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="订单列表" description="按状态分类查看订单,支持发货、催付与导出。">
      <template #extra>
        <NButton @click="message.info('导出订单（演示）')">导出</NButton>
      </template>
    </PageHeader>

    <!-- 状态 Tabs -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white px-3">
      <NTabs v-model:value="activeTab" type="line" animated>
        <NTab name="all">
          全部
          <NBadge :value="counts.all" :max="999" class="ml-2" :color="'#94a3b8'" />
        </NTab>
        <NTab v-for="(label, key) in ORDER_STATUS" :key="key" :name="key">
          {{ label }}
          <NBadge :value="counts[key as OrderStatus]" :max="999" class="ml-2" :color="'#94a3b8'" />
        </NTab>
      </NTabs>
    </div>

    <!-- 筛选 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput v-model:value="search" placeholder="订单号 / 客户" clearable style="width: 240px" />
        <NDatePicker v-model:value="dateRange" type="daterange" clearable />
        <NButton type="primary" ghost>查询</NButton>
        <NButton @click="() => { search = ''; dateRange = null; }">重置</NButton>
      </NSpace>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: Order) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1300"
      />
    </div>
  </section>
</template>
