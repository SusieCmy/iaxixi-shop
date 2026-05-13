<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NInput,
  NSelect,
  NSpace,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
  type SelectOption,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockUsers } from "@/mocks/users";
import { USER_STATUS, type AppUser, type UserStatus } from "@/types";
import { formatDate, formatMoney, formatNumber } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();
const data = ref<AppUser[]>([...mockUsers]);
const search = ref("");
const levelFilter = ref<string | null>(null);
const statusFilter = ref<UserStatus | null>(null);

const levelOptions: SelectOption[] = ["LV.1", "LV.2", "LV.3", "LV.4", "LV.5"].map((v) => ({ value: v, label: v }));
const statusOptions: SelectOption[] = Object.entries(USER_STATUS).map(([value, label]) => ({ value, label }));

const filtered = computed(() =>
  data.value.filter((u) => {
    if (search.value && !u.nickname.includes(search.value) && !u.phone.includes(search.value)) return false;
    if (levelFilter.value && u.level !== levelFilter.value) return false;
    if (statusFilter.value && u.status !== statusFilter.value) return false;
    return true;
  }),
);

function toggleBan(row: AppUser) {
  const next: UserStatus = row.status === "banned" ? "active" : "banned";
  dialog.warning({
    title: next === "banned" ? "封禁用户" : "解封用户",
    content: `确认${next === "banned" ? "封禁" : "解封"}用户「${row.nickname}」?`,
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: () => {
      row.status = next;
      message.success("操作成功");
    },
  });
}

const columns: DataTableColumns<AppUser> = [
  {
    title: "用户",
    key: "nickname",
    minWidth: 200,
    render: (row) =>
      h("div", { class: "flex items-center gap-3" }, [
        h(
          "div",
          {
            class:
              "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-brand-500 text-lg",
          },
          row.avatar,
        ),
        h("div", { class: "flex flex-col" }, [
          h("span", { class: "text-sm font-medium text-text-primary" }, row.nickname),
          h("span", { class: "text-xs text-text-tertiary" }, row.id),
        ]),
      ]),
  },
  { title: "手机", key: "phone", width: 140 },
  {
    title: "等级",
    key: "level",
    width: 80,
    render: (row) => h(NTag, { size: "small", type: "info", bordered: false }, () => row.level),
  },
  { title: "积分", key: "points", width: 100, render: (row) => formatNumber(row.points) },
  { title: "订单数", key: "orderCount", width: 90 },
  { title: "累计消费", key: "totalSpent", width: 120, render: (row) => formatMoney(row.totalSpent) },
  {
    title: "状态",
    key: "status",
    width: 90,
    render: (row) =>
      h(
        NTag,
        { type: row.status === "active" ? "success" : "error", size: "small", bordered: false },
        () => USER_STATUS[row.status],
      ),
  },
  { title: "注册时间", key: "registeredAt", width: 120, render: (row) => formatDate(row.registeredAt) },
  {
    title: "操作",
    key: "actions",
    width: 180,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("查看详情（演示）") }, () => "详情"),
        h(NButton, { size: "tiny", text: true, type: "warning", onClick: () => message.info("调整积分（演示）") }, () => "调整积分"),
        h(
          NButton,
          { size: "tiny", text: true, type: "error", onClick: () => toggleBan(row) },
          () => (row.status === "banned" ? "解封" : "封禁"),
        ),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="用户列表" description="管理所有注册用户,支持调整积分、封禁与查看消费明细。">
      <template #extra>
        <NButton @click="message.info('导出（演示）')">导出</NButton>
      </template>
    </PageHeader>

    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput v-model:value="search" placeholder="昵称 / 手机号" clearable style="width: 220px" />
        <NSelect v-model:value="levelFilter" :options="levelOptions" placeholder="等级" clearable style="width: 120px" />
        <NSelect v-model:value="statusFilter" :options="statusOptions" placeholder="状态" clearable style="width: 120px" />
        <NButton type="primary" ghost>查询</NButton>
        <NButton @click="() => { search = ''; levelFilter = null; statusFilter = null; }">重置</NButton>
      </NSpace>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: AppUser) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1300"
      />
    </div>
  </section>
</template>
