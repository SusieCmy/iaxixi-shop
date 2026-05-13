<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NDatePicker,
  NInput,
  NSelect,
  NSpace,
  NTag,
  type DataTableColumns,
  type SelectOption,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockLogs } from "@/mocks/system";
import type { OperationLog } from "@/types";
import { formatDateTime } from "@/utils/format";

const data = ref<OperationLog[]>([...mockLogs]);
const search = ref("");
const moduleFilter = ref<string | null>(null);
const dateRange = ref<[number, number] | null>(null);

const moduleOptions = computed<SelectOption[]>(() => {
  const set = new Set<string>();
  data.value.forEach((l) => set.add(l.module));
  return Array.from(set).map((v) => ({ value: v, label: v }));
});

const filtered = computed(() =>
  data.value.filter((l) => {
    if (search.value && !l.operator.includes(search.value) && !l.detail.includes(search.value)) return false;
    if (moduleFilter.value && l.module !== moduleFilter.value) return false;
    if (dateRange.value) {
      const ts = new Date(l.createdAt).getTime();
      if (ts < dateRange.value[0] || ts > dateRange.value[1]) return false;
    }
    return true;
  }),
);

const columns: DataTableColumns<OperationLog> = [
  { title: "操作人", key: "operator", width: 120 },
  {
    title: "模块",
    key: "module",
    width: 120,
    render: (row) => h(NTag, { size: "small", type: "info", bordered: false }, () => row.module),
  },
  {
    title: "动作",
    key: "action",
    width: 100,
    render: (row) => h(NTag, { size: "small", bordered: false }, () => row.action),
  },
  { title: "详情", key: "detail", minWidth: 260 },
  { title: "IP", key: "ip", width: 130, render: (row) => h("code", { class: "text-xs text-text-secondary" }, row.ip) },
  { title: "时间", key: "createdAt", width: 160, render: (row) => formatDateTime(row.createdAt) },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="操作日志" description="记录所有管理员的关键操作,支持按模块、时间检索。">
      <template #extra>
        <NButton @click="() => { search = ''; moduleFilter = null; dateRange = null; }">清空筛选</NButton>
      </template>
    </PageHeader>

    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput v-model:value="search" placeholder="操作人 / 关键词" clearable style="width: 220px" />
        <NSelect
          v-model:value="moduleFilter"
          :options="moduleOptions"
          placeholder="模块"
          clearable
          style="width: 160px"
        />
        <NDatePicker v-model:value="dateRange" type="daterange" clearable />
      </NSpace>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: OperationLog) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 15 }"
      />
    </div>
  </section>
</template>
