<script setup lang="ts">
// 库存管理 —— 对接 /admin/stock/*
// 功能：列表（按 SKU 粒度） / 低库存筛选 / 入库 / 出库 / 盘点调整 / 变动流水
import { computed, h, reactive, ref } from "vue";
import {
  NButton,
  NDataTable,
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NImage,
  NInput,
  NInputNumber,
  NRadioButton,
  NRadioGroup,
  NSpace,
  NSpin,
  NSwitch,
  NTag,
  useMessage,
  type DataTableColumns,
  type PaginationProps,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import {
  useStockAdjustMutation,
  useStockListQuery,
  useStockLogsQuery,
  type StockAdjustPayload,
  type StockItem,
  type StockLog,
  type StockLogQuery,
} from "@/api";
import { formatDateTime, formatNumber } from "@/utils/format";

const message = useMessage();

// ========================= 列表查询 =========================
const params = reactive<{
  page: number;
  pageSize: number;
  keyword?: string;
  lowStock?: number;
  threshold?: number;
}>({
  page: 1,
  pageSize: 10,
  threshold: 10,
});

const searchInput = ref("");
const lowStockOnly = ref(false);

const stockQuery = useStockListQuery(() => params);
const rows = computed<StockItem[]>(() => stockQuery.data.value?.list ?? []);
const total = computed(() => stockQuery.data.value?.total ?? 0);

const pagination = computed<PaginationProps>(() => ({
  page: params.page,
  pageSize: params.pageSize,
  itemCount: total.value,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  onChange: (p) => (params.page = p),
  onUpdatePageSize: (size) => {
    params.pageSize = size;
    params.page = 1;
  },
}));

function applyFilters() {
  params.keyword = searchInput.value || undefined;
  params.lowStock = lowStockOnly.value ? 1 : undefined;
  params.page = 1;
}

function resetFilters() {
  searchInput.value = "";
  lowStockOnly.value = false;
  applyFilters();
}

// ========================= 调整库存 =========================
const adjustMutation = useStockAdjustMutation();

const adjustShow = ref(false);
const adjustTarget = ref<StockItem | null>(null);
const adjustModel = ref<StockAdjustPayload>(emptyAdjust());

function emptyAdjust(): StockAdjustPayload {
  return {
    productId: "",
    skuId: null,
    changeType: "inbound",
    amount: 0,
    reason: "",
  };
}

function openAdjust(row: StockItem) {
  adjustTarget.value = row;
  adjustModel.value = {
    productId: row.productId,
    skuId: row.skuId,
    changeType: "inbound",
    amount: 0,
    reason: "",
  };
  adjustShow.value = true;
}

function submitAdjust() {
  if (!adjustTarget.value) return;
  if (adjustModel.value.amount === undefined || adjustModel.value.amount === null) {
    message.warning("请填写数量");
    return;
  }
  if (
    (adjustModel.value.changeType === "inbound" ||
      adjustModel.value.changeType === "outbound") &&
    adjustModel.value.amount <= 0
  ) {
    message.warning("入库/出库数量必须 > 0");
    return;
  }
  if (adjustModel.value.changeType === "adjust" && adjustModel.value.amount < 0) {
    message.warning("目标库存不能为负数");
    return;
  }
  adjustMutation.mutate(adjustModel.value, {
    onSuccess: (r) => {
      message.success(`已${changeTypeLabel(adjustModel.value.changeType)}：${r.before} → ${r.after}`);
      adjustShow.value = false;
    },
  });
}

function changeTypeLabel(t: string) {
  return (
    {
      inbound: "入库",
      outbound: "出库",
      adjust: "盘点调整",
      order_deduct: "订单扣减",
      order_revert: "订单回滚",
    } as Record<string, string>
  )[t] || t;
}

// ========================= 流水抽屉 =========================
const logShow = ref(false);
const logParams = reactive<StockLogQuery>({
  page: 1,
  pageSize: 20,
});
const logsQuery = useStockLogsQuery(() => logParams);
const logRows = computed<StockLog[]>(() => logsQuery.data.value?.list ?? []);
const logTotal = computed(() => logsQuery.data.value?.total ?? 0);

function openLogs(row?: StockItem) {
  if (row) {
    logParams.productId = row.productId;
    logParams.skuId = row.skuId;
  } else {
    logParams.productId = undefined;
    logParams.skuId = undefined;
  }
  logParams.page = 1;
  logShow.value = true;
}

const logPagination = computed<PaginationProps>(() => ({
  page: logParams.page,
  pageSize: logParams.pageSize,
  itemCount: logTotal.value,
  onChange: (p) => (logParams.page = p),
}));

// ========================= 列定义 =========================
const columns: DataTableColumns<StockItem> = [
  {
    title: "商品 / SKU",
    key: "name",
    minWidth: 280,
    render: (row) =>
      h("div", { class: "flex items-center gap-3" }, [
        row.coverImage
          ? h(NImage, {
              src: row.coverImage,
              width: 44,
              height: 44,
              objectFit: "cover",
              previewDisabled: true,
              style: "border-radius: 6px; overflow: hidden;",
            })
          : h(
              "div",
              {
                class:
                  "flex h-11 w-11 items-center justify-center rounded bg-rose-soft text-xs text-text-tertiary",
              },
              "无图",
            ),
        h("div", { class: "flex flex-col" }, [
          h("span", { class: "font-medium text-text-primary" }, row.productName),
          h(
            "span",
            { class: "text-xs text-text-secondary" },
            `${row.skuName}${row.skuCode ? ` · ${row.skuCode}` : ""}`,
          ),
        ]),
      ]),
  },
  {
    title: "库存",
    key: "stock",
    width: 110,
    render: (row) =>
      h(
        "span",
        { class: row.lowStock ? "font-semibold text-red-600" : "text-text-primary" },
        formatNumber(row.stock),
      ),
  },
  {
    title: "状态",
    key: "lowStock",
    width: 100,
    render: (row) =>
      row.lowStock
        ? h(NTag, { type: "error", size: "small", bordered: false }, () => "低库存")
        : h(NTag, { type: "success", size: "small", bordered: false }, () => "正常"),
  },
  {
    title: "上架",
    key: "productStatus",
    width: 80,
    render: (row) =>
      row.productStatus === 1
        ? h(NTag, { type: "info", size: "small", bordered: false }, () => "在售")
        : h(NTag, { size: "small", bordered: false }, () => "下架"),
  },
  {
    title: "操作",
    key: "actions",
    width: 180,
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(
          NButton,
          { size: "tiny", text: true, type: "primary", onClick: () => openAdjust(row) },
          () => "调整库存",
        ),
        h(
          NButton,
          { size: "tiny", text: true, type: "info", onClick: () => openLogs(row) },
          () => "流水",
        ),
      ]),
  },
];

// 流水列
const logColumns: DataTableColumns<StockLog> = [
  {
    title: "时间",
    key: "createdAt",
    width: 160,
    render: (r) => formatDateTime(r.createdAt),
  },
  {
    title: "类型",
    key: "changeType",
    width: 100,
    render: (r) => {
      const map: Record<string, "info" | "warning" | "success" | "error" | "default"> = {
        inbound: "success",
        outbound: "warning",
        adjust: "info",
        order_deduct: "error",
        order_revert: "default",
      };
      return h(NTag, { type: map[r.changeType] ?? "default", size: "small", bordered: false }, () =>
        changeTypeLabel(r.changeType),
      );
    },
  },
  {
    title: "变动",
    key: "delta",
    width: 90,
    render: (r) =>
      h(
        "span",
        { class: r.delta >= 0 ? "text-green-600" : "text-red-600" },
        r.delta >= 0 ? `+${r.delta}` : `${r.delta}`,
      ),
  },
  { title: "前", key: "beforeStock", width: 70 },
  { title: "后", key: "afterStock", width: 70 },
  { title: "备注", key: "reason", minWidth: 160 },
  { title: "操作人", key: "operatorName", width: 110 },
];
</script>

<template>
  <section class="p-6">
    <PageHeader
      title="库存管理"
      description="按 SKU 粒度管理库存，支持入库、出库、盘点调整与变动流水追溯。"
    >
      <template #extra>
        <NButton :loading="stockQuery.isFetching.value" @click="stockQuery.refetch()">
          刷新
        </NButton>
        <NButton type="primary" ghost @click="openLogs()">全部流水</NButton>
      </template>
    </PageHeader>

    <!-- 筛选 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput
          v-model:value="searchInput"
          placeholder="商品名 / SKU 名 / 编码"
          clearable
          style="width: 240px"
          @keyup.enter="applyFilters"
        />
        <NFormItem label="仅看低库存" label-placement="left" :show-feedback="false">
          <NSwitch v-model:value="lowStockOnly" />
        </NFormItem>
        <NFormItem label="阈值" label-placement="left" :show-feedback="false">
          <NInputNumber v-model:value="params.threshold" :min="0" :precision="0" size="small" style="width: 100px" />
        </NFormItem>
        <NButton type="primary" ghost @click="applyFilters">查询</NButton>
        <NButton @click="resetFilters">重置</NButton>
      </NSpace>
    </div>

    <!-- 表格 -->
    <div class="rounded-lg border border-rose-border bg-white">
      <NSpin :show="stockQuery.isLoading.value">
        <NDataTable
          remote
          :columns="columns"
          :data="rows"
          :row-key="(row: StockItem) => row.skuId"
          :bordered="false"
          :pagination="pagination"
        />
      </NSpin>
    </div>

    <!-- 调整库存抽屉 -->
    <NDrawer v-model:show="adjustShow" :width="420" placement="right">
      <NDrawerContent title="调整库存" closable>
        <div v-if="adjustTarget" class="mb-4 rounded border border-rose-border bg-rose-soft/30 p-3">
          <div class="font-medium text-text-primary">{{ adjustTarget.productName }}</div>
          <div class="mt-1 text-sm text-text-secondary">{{ adjustTarget.skuName }}</div>
          <div class="mt-2 text-sm">
            当前库存：<span class="font-semibold text-text-primary">{{ adjustTarget.stock }}</span>
          </div>
        </div>

        <NForm label-placement="top">
          <NFormItem label="操作类型" required>
            <NRadioGroup v-model:value="adjustModel.changeType">
              <NRadioButton value="inbound">入库 (+)</NRadioButton>
              <NRadioButton value="outbound">出库 (-)</NRadioButton>
              <NRadioButton value="adjust">盘点（直接设值）</NRadioButton>
            </NRadioGroup>
          </NFormItem>

          <NFormItem
            :label="adjustModel.changeType === 'adjust' ? '目标库存' : '数量'"
            required
          >
            <NInputNumber
              v-model:value="adjustModel.amount"
              :min="0"
              :precision="0"
              class="!w-full"
            />
          </NFormItem>

          <NFormItem label="备注（可选）">
            <NInput
              v-model:value="adjustModel.reason"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 4 }"
              placeholder="如：补货 / 退货入库 / 盘点差异"
              maxlength="200"
              show-count
            />
          </NFormItem>
        </NForm>

        <template #footer>
          <NSpace>
            <NButton @click="adjustShow = false">取消</NButton>
            <NButton
              type="primary"
              :loading="adjustMutation.isPending.value"
              @click="submitAdjust"
            >
              确定
            </NButton>
          </NSpace>
        </template>
      </NDrawerContent>
    </NDrawer>

    <!-- 流水抽屉 -->
    <NDrawer v-model:show="logShow" :width="720" placement="right">
      <NDrawerContent
        :title="logParams.productId ? '库存变动流水（当前 SKU）' : '全部库存流水'"
        :native-scrollbar="false"
        closable
      >
        <NSpin :show="logsQuery.isLoading.value">
          <NDataTable
            remote
            :columns="logColumns"
            :data="logRows"
            :row-key="(r: StockLog) => r.id"
            :bordered="false"
            :pagination="logPagination"
            size="small"
          />
        </NSpin>
      </NDrawerContent>
    </NDrawer>
  </section>
</template>
