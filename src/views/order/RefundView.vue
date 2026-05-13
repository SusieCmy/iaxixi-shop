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
import { mockRefunds } from "@/mocks/orders";
import { REFUND_STATUS, type Refund, type RefundStatus } from "@/types";
import { formatDateTime, formatMoney } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();
const data = ref<Refund[]>([...mockRefunds]);
const search = ref("");
const statusFilter = ref<RefundStatus | null>(null);

const statusOptions: SelectOption[] = Object.entries(REFUND_STATUS).map(([value, label]) => ({ value, label }));

const filtered = computed(() =>
  data.value.filter((r) => {
    if (search.value && !r.orderNo.includes(search.value) && !r.userName.includes(search.value)) return false;
    if (statusFilter.value && r.status !== statusFilter.value) return false;
    return true;
  }),
);

function approve(row: Refund) {
  dialog.warning({
    title: "同意退款",
    content: `确认同意「${row.orderNo}」的退款申请,金额 ${formatMoney(row.amount)}?`,
    positiveText: "同意",
    negativeText: "取消",
    onPositiveClick: () => {
      row.status = "approved";
      message.success("已同意退款,即将退款到原支付账户");
      setTimeout(() => {
        row.status = "refunded";
      }, 1500);
    },
  });
}

function reject(row: Refund) {
  dialog.error({
    title: "拒绝退款",
    content: `确认拒绝「${row.orderNo}」的退款申请?`,
    positiveText: "拒绝",
    negativeText: "取消",
    onPositiveClick: () => {
      row.status = "rejected";
      message.success("已拒绝退款");
    },
  });
}

const statusType: Record<RefundStatus, "warning" | "info" | "success" | "error"> = {
  applying: "warning",
  approved: "info",
  rejected: "error",
  refunded: "success",
};

const columns: DataTableColumns<Refund> = [
  { title: "订单号", key: "orderNo", width: 180 },
  { title: "客户", key: "userName", width: 100 },
  { title: "商品", key: "productName", minWidth: 200 },
  { title: "退款金额", key: "amount", width: 110, render: (row) => formatMoney(row.amount) },
  { title: "申请原因", key: "reason", width: 140 },
  {
    title: "状态",
    key: "status",
    width: 100,
    render: (row) => h(NTag, { type: statusType[row.status], size: "small", bordered: false }, () => REFUND_STATUS[row.status]),
  },
  { title: "申请时间", key: "appliedAt", width: 160, render: (row) => formatDateTime(row.appliedAt) },
  {
    title: "操作",
    key: "actions",
    width: 200,
    fixed: "right",
    render: (row) =>
      row.status === "applying"
        ? h(NSpace, { size: 6 }, () => [
            h(NButton, { size: "tiny", text: true, type: "success", onClick: () => approve(row) }, () => "同意"),
            h(NButton, { size: "tiny", text: true, type: "error", onClick: () => reject(row) }, () => "拒绝"),
            h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("详情（演示）") }, () => "详情"),
          ])
        : h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("详情（演示）") }, () => "详情"),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="售后 / 退款" description="处理用户发起的退款工单,支持同意、拒绝与备注。" />

    <!-- 筛选 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput v-model:value="search" placeholder="订单号 / 客户" clearable style="width: 240px" />
        <NSelect
          v-model:value="statusFilter"
          :options="statusOptions"
          placeholder="状态"
          clearable
          style="width: 140px"
        />
        <NButton type="primary" ghost>查询</NButton>
        <NButton @click="() => { search = ''; statusFilter = null; }">重置</NButton>
      </NSpace>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: Refund) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1100"
      />
    </div>
  </section>
</template>
