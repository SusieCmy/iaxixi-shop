<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NInput,
  NSelect,
  NSpace,
  NTag,
  useMessage,
  type DataTableColumns,
  type SelectOption,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockTodos } from "@/mocks/workbench";
import { TODO_PRIORITY, TODO_STATUS, type TodoItem, type TodoPriority, type TodoStatus } from "@/types";
import { formatDate } from "@/utils/format";

const message = useMessage();
const data = ref<TodoItem[]>([...mockTodos]);
const search = ref("");
const statusFilter = ref<TodoStatus | null>(null);
const priorityFilter = ref<TodoPriority | null>(null);

const statusOptions: SelectOption[] = Object.entries(TODO_STATUS).map(([value, label]) => ({ value, label }));
const priorityOptions: SelectOption[] = Object.entries(TODO_PRIORITY).map(([value, label]) => ({ value, label }));

const filtered = computed(() =>
  data.value.filter((t) => {
    if (search.value && !t.title.includes(search.value)) return false;
    if (statusFilter.value && t.status !== statusFilter.value) return false;
    if (priorityFilter.value && t.priority !== priorityFilter.value) return false;
    return true;
  }),
);

function resetFilters() {
  search.value = "";
  statusFilter.value = null;
  priorityFilter.value = null;
}

function markDone(row: TodoItem) {
  row.status = "done";
  message.success(`「${row.title}」已标记完成`);
}

const priorityColor: Record<TodoPriority, "error" | "warning" | "info"> = {
  high: "error",
  medium: "warning",
  low: "info",
};

const columns: DataTableColumns<TodoItem> = [
  { title: "标题", key: "title", minWidth: 280 },
  { title: "所属模块", key: "module", width: 120 },
  {
    title: "优先级",
    key: "priority",
    width: 100,
    render: (row) =>
      h(NTag, { type: priorityColor[row.priority], size: "small", round: true }, { default: () => TODO_PRIORITY[row.priority] }),
  },
  {
    title: "状态",
    key: "status",
    width: 100,
    render: (row) =>
      h(
        NTag,
        { type: row.status === "done" ? "success" : "warning", size: "small", bordered: false },
        { default: () => TODO_STATUS[row.status] },
      ),
  },
  { title: "负责人", key: "assignee", width: 110 },
  { title: "截止时间", key: "dueAt", width: 120, render: (row) => formatDate(row.dueAt) },
  {
    title: "操作",
    key: "actions",
    width: 120,
    fixed: "right",
    render: (row) =>
      row.status === "done"
        ? h("span", { class: "text-text-tertiary text-xs" }, "已完成")
        : h(
            NButton,
            { size: "tiny", type: "primary", text: true, onClick: () => markDone(row) },
            { default: () => "标记完成" },
          ),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="待办事项" description="集中处理来自各模块的运营事项与工单。">
      <template #extra>
        <NButton type="primary" @click="message.info('新建待办（演示）')">+ 新建待办</NButton>
      </template>
    </PageHeader>

    <!-- 筛选 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput v-model:value="search" placeholder="按标题搜索" clearable style="width: 220px" />
        <NSelect
          v-model:value="statusFilter"
          :options="statusOptions"
          placeholder="状态"
          clearable
          style="width: 140px"
        />
        <NSelect
          v-model:value="priorityFilter"
          :options="priorityOptions"
          placeholder="优先级"
          clearable
          style="width: 140px"
        />
        <NButton @click="resetFilters">重置</NButton>
      </NSpace>
    </div>

    <!-- 表格 -->
    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable :columns="columns" :data="filtered" :bordered="false" :pagination="{ pageSize: 10 }" />
    </div>
  </section>
</template>
