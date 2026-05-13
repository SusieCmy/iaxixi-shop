<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NInput,
  NSelect,
  NSpace,
  NTag,
  type DataTableColumns,
  type SelectOption,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import StatCard from "@/components/StatCard.vue";
import { mockPointRecords } from "@/mocks/users";
import { POINT_TYPE, type PointRecord, type PointType } from "@/types";
import { formatDateTime, formatNumber } from "@/utils/format";

const data = ref<PointRecord[]>([...mockPointRecords]);
const search = ref("");
const typeFilter = ref<PointType | null>(null);

const typeOptions: SelectOption[] = Object.entries(POINT_TYPE).map(([value, label]) => ({ value, label }));

const stats = computed(() => {
  const earn = data.value.filter((r) => r.type === "earn").reduce((s, r) => s + r.amount, 0);
  const spend = data.value.filter((r) => r.type === "spend").reduce((s, r) => s + r.amount, 0);
  return { earn, spend: Math.abs(spend), total: earn + spend };
});

const filtered = computed(() =>
  data.value.filter((r) => {
    if (search.value && !r.userName.includes(search.value)) return false;
    if (typeFilter.value && r.type !== typeFilter.value) return false;
    return true;
  }),
);

const columns: DataTableColumns<PointRecord> = [
  { title: "用户", key: "userName", width: 110 },
  {
    title: "类型",
    key: "type",
    width: 90,
    render: (row) =>
      h(
        NTag,
        { type: row.type === "earn" ? "success" : "warning", size: "small", bordered: false },
        () => POINT_TYPE[row.type],
      ),
  },
  {
    title: "积分变化",
    key: "amount",
    width: 120,
    render: (row) =>
      h(
        "span",
        { class: row.amount > 0 ? "text-green-600 font-semibold" : "text-red-600 font-semibold" },
        `${row.amount > 0 ? "+" : ""}${row.amount}`,
      ),
  },
  { title: "操作后余额", key: "balance", width: 110, render: (row) => formatNumber(row.balance) },
  { title: "来源 / 用途", key: "source", minWidth: 140 },
  { title: "时间", key: "createdAt", width: 160, render: (row) => formatDateTime(row.createdAt) },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="积分记录" description="查看所有积分获得与消耗明细,支持按用户筛选。" />

    <!-- 概览 -->
    <div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
      <StatCard label="累计发放" :value="formatNumber(stats.earn)" />
      <StatCard label="累计消耗" :value="formatNumber(stats.spend)" />
      <StatCard label="净流通" :value="formatNumber(stats.total)" />
    </div>

    <!-- 筛选 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput v-model:value="search" placeholder="用户昵称" clearable style="width: 200px" />
        <NSelect v-model:value="typeFilter" :options="typeOptions" placeholder="类型" clearable style="width: 120px" />
        <NButton @click="() => { search = ''; typeFilter = null; }">重置</NButton>
      </NSpace>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: PointRecord) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 15 }"
      />
    </div>
  </section>
</template>
