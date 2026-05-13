<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NInput,
  NProgress,
  NSelect,
  NSpace,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
  type SelectOption,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockCoupons } from "@/mocks/marketing";
import { COUPON_STATUS, COUPON_TYPE, type Coupon, type CouponStatus, type CouponType } from "@/types";
import { formatDate, formatNumber } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();
const data = ref<Coupon[]>([...mockCoupons]);
const search = ref("");
const typeFilter = ref<CouponType | null>(null);
const statusFilter = ref<CouponStatus | null>(null);

const typeOptions: SelectOption[] = Object.entries(COUPON_TYPE).map(([value, label]) => ({ value, label }));
const statusOptions: SelectOption[] = Object.entries(COUPON_STATUS).map(([value, label]) => ({ value, label }));

const filtered = computed(() =>
  data.value.filter((c) => {
    if (search.value && !c.name.includes(search.value)) return false;
    if (typeFilter.value && c.type !== typeFilter.value) return false;
    if (statusFilter.value && c.status !== statusFilter.value) return false;
    return true;
  }),
);

function deleteCoupon(row: Coupon) {
  dialog.error({
    title: "删除优惠券",
    content: `确认删除「${row.name}」?已发放的将无法继续使用。`,
    positiveText: "确认删除",
    negativeText: "取消",
    onPositiveClick: () => {
      data.value = data.value.filter((c) => c.id !== row.id);
      message.success("已删除");
    },
  });
}

const statusType: Record<CouponStatus, "success" | "default" | "warning"> = {
  active: "success",
  expired: "default",
  draft: "warning",
};

const columns: DataTableColumns<Coupon> = [
  { title: "优惠券名", key: "name", minWidth: 180 },
  {
    title: "类型",
    key: "type",
    width: 100,
    render: (row) => h(NTag, { size: "small", type: "info", bordered: false }, () => COUPON_TYPE[row.type]),
  },
  {
    title: "面额 / 折扣",
    key: "value",
    width: 120,
    render: (row) =>
      h(
        "span",
        { class: "font-semibold text-rose-600" },
        row.type === "amount" ? `¥${row.value}` : `${row.value} 折`,
      ),
  },
  {
    title: "门槛",
    key: "threshold",
    width: 100,
    render: (row) => (row.threshold > 0 ? `满 ¥${row.threshold}` : "无门槛"),
  },
  {
    title: "领取进度",
    key: "claimed",
    width: 180,
    render: (row) =>
      h("div", { class: "flex flex-col gap-1" }, [
        h(NProgress, {
          type: "line",
          percentage: Math.round((row.claimed / row.total) * 100),
          height: 6,
          showIndicator: false,
        }),
        h(
          "span",
          { class: "text-xs text-text-secondary" },
          `${formatNumber(row.claimed)} / ${formatNumber(row.total)} (用 ${formatNumber(row.used)})`,
        ),
      ]),
  },
  {
    title: "状态",
    key: "status",
    width: 90,
    render: (row) => h(NTag, { type: statusType[row.status], size: "small", bordered: false }, () => COUPON_STATUS[row.status]),
  },
  { title: "有效期", key: "endAt", width: 200, render: (row) => `${formatDate(row.startAt)} ~ ${formatDate(row.endAt)}` },
  {
    title: "操作",
    key: "actions",
    width: 180,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("编辑（演示）") }, () => "编辑"),
        h(NButton, { size: "tiny", text: true, onClick: () => message.info("发放记录（演示）") }, () => "发放"),
        h(NButton, { size: "tiny", text: true, type: "error", onClick: () => deleteCoupon(row) }, () => "删除"),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="优惠券" description="管理满减券、折扣券与积分兑换券,支持发放进度跟踪。">
      <template #extra>
        <NButton type="primary" @click="message.info('新建优惠券（演示）')">+ 新建优惠券</NButton>
      </template>
    </PageHeader>

    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput v-model:value="search" placeholder="优惠券名" clearable style="width: 200px" />
        <NSelect v-model:value="typeFilter" :options="typeOptions" placeholder="类型" clearable style="width: 130px" />
        <NSelect v-model:value="statusFilter" :options="statusOptions" placeholder="状态" clearable style="width: 130px" />
        <NButton @click="() => { search = ''; typeFilter = null; statusFilter = null; }">重置</NButton>
      </NSpace>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: Coupon) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1200"
      />
    </div>
  </section>
</template>
