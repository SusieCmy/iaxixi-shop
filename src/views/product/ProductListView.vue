<script setup lang="ts">
// 商品列表 —— 对接 /admin/product/*
// - 列表 / 筛选 / 上下架 / 删除 / 新增 / 编辑（抽屉）
import { computed, h, reactive, ref } from "vue";
import {
  NButton,
  NDataTable,
  NImage,
  NInput,
  NSelect,
  NSpace,
  NSpin,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
  type PaginationProps,
  type SelectOption,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import {
  useCategoriesQuery,
  useDeleteProductMutation,
  useProductStatusMutation,
  useProductsQuery,
  type ProductListQuery,
} from "@/api";
import type { Product } from "@/types";
import { PRODUCT_STATUS, productStatusFromCode } from "@/types";
import { formatMoney, formatNumber } from "@/utils/format";
import ProductEditDrawer from "@/views/product/ProductEditDrawer.vue";

const message = useMessage();
const dialog = useDialog();

// ========================= 查询参数 =========================
const params = reactive<ProductListQuery>({
  page: 1,
  pageSize: 10,
});

const searchInput = ref("");
const categoryInput = ref<string | null>(null);
const statusInput = ref<number | null>(null);
const checkedRowKeys = ref<Array<string | number>>([]);

// ========================= vue-query =========================
const productsQuery = useProductsQuery(() => params);
const categoriesQuery = useCategoriesQuery();
const deleteMutation = useDeleteProductMutation();
const statusMutation = useProductStatusMutation();

const categoryOptions = computed<SelectOption[]>(
  () => (categoriesQuery.data.value ?? []).map((c) => ({ value: c.id, label: c.name })),
);

const statusOptions: SelectOption[] = [
  { value: 1, label: PRODUCT_STATUS.online },
  { value: 0, label: PRODUCT_STATUS.offline },
];

const rows = computed<Product[]>(() => productsQuery.data.value?.list ?? []);
const total = computed(() => productsQuery.data.value?.total ?? 0);

const pagination = computed<PaginationProps>(() => ({
  page: params.page,
  pageSize: params.pageSize,
  itemCount: total.value,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  onChange: (p: number) => {
    params.page = p;
  },
  onUpdatePageSize: (size: number) => {
    params.pageSize = size;
    params.page = 1;
  },
}));

// ========================= 操作 =========================
function applyFilters() {
  params.keyword = searchInput.value || undefined;
  params.categoryId = categoryInput.value ?? undefined;
  params.status = statusInput.value ?? undefined;
  params.page = 1;
}

function resetFilters() {
  searchInput.value = "";
  categoryInput.value = null;
  statusInput.value = null;
  applyFilters();
}

function toggleStatus(row: Product) {
  const next = row.status === 1 ? 0 : 1;
  dialog.warning({
    title: next === 1 ? "上架商品" : "下架商品",
    content: `确认将「${row.name}」${next === 1 ? "上架" : "下架"}吗？`,
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: () => {
      statusMutation.mutate(
        { id: row.id, status: next },
        { onSuccess: () => message.success("操作成功") },
      );
    },
  });
}

function deleteProduct(row: Product) {
  dialog.error({
    title: "删除商品",
    content: `删除后无法恢复，确认删除「${row.name}」吗？`,
    positiveText: "确认删除",
    negativeText: "取消",
    onPositiveClick: () => {
      deleteMutation.mutate(row.id, {
        onSuccess: () => message.success("已删除"),
      });
    },
  });
}

function batchOffline() {
  if (!checkedRowKeys.value.length) {
    message.warning("请先选择要操作的商品");
    return;
  }
  dialog.warning({
    title: "批量下架",
    content: `确认批量下架 ${checkedRowKeys.value.length} 件商品？`,
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: async () => {
      await Promise.all(
        checkedRowKeys.value.map((id) =>
          statusMutation.mutateAsync({ id: String(id), status: 0 }),
        ),
      );
      checkedRowKeys.value = [];
      message.success("批量下架完成");
    },
  });
}

// ========================= 编辑抽屉 =========================
const drawerShow = ref(false);
const editingId = ref<string | null>(null);

function openCreate() {
  editingId.value = null;
  drawerShow.value = true;
}

function openEdit(row: Product) {
  editingId.value = row.id;
  drawerShow.value = true;
}

function handleSaved() {
  // mutation 内已 invalidate，list 会自动刷新；此处仅做钩子位
}

// ========================= 列定义 =========================
const statusType: Record<number, "success" | "warning"> = {
  1: "success",
  0: "warning",
};

const columns: DataTableColumns<Product> = [
  { type: "selection" },
  {
    title: "商品",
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
          h("span", { class: "font-medium text-text-primary" }, row.name),
          h("span", { class: "text-xs text-text-tertiary" }, `ID: ${row.id}`),
        ]),
      ]),
  },
  { title: "分类", key: "categoryName", width: 110 },
  { title: "售价", key: "price", width: 100, render: (row) => formatMoney(row.price) },
  { title: "库存", key: "stock", width: 90, render: (row) => formatNumber(row.stock) },
  { title: "销量", key: "sales", width: 90, render: (row) => formatNumber(row.sales) },
  {
    title: "标签",
    key: "tags",
    width: 160,
    render: (row) =>
      row.tags.length
        ? h(NSpace, { size: 4 }, () =>
            row.tags.map((t) =>
              h(NTag, { size: "small", bordered: false, type: "info" }, () => t),
            ),
          )
        : h("span", { class: "text-text-tertiary" }, "-"),
  },
  {
    title: "状态",
    key: "status",
    width: 90,
    render: (row) =>
      h(
        NTag,
        { type: statusType[row.status] ?? "default", size: "small", bordered: false },
        () => PRODUCT_STATUS[productStatusFromCode(row.status)],
      ),
  },
  {
    title: "操作",
    key: "actions",
    width: 200,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(
          NButton,
          { size: "tiny", text: true, type: "primary", onClick: () => openEdit(row) },
          () => "编辑",
        ),
        h(
          NButton,
          {
            size: "tiny",
            text: true,
            type: row.status === 1 ? "warning" : "success",
            onClick: () => toggleStatus(row),
          },
          () => (row.status === 1 ? "下架" : "上架"),
        ),
        h(
          NButton,
          { size: "tiny", text: true, type: "error", onClick: () => deleteProduct(row) },
          () => "删除",
        ),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader
      title="商品列表"
      description="管理所有商品（含下架与未上架），支持新增、编辑、上下架、删除与 SKU 规格维护。"
    >
      <template #extra>
        <NButton :loading="productsQuery.isFetching.value" @click="productsQuery.refetch()">
          刷新
        </NButton>
        <NButton type="primary" @click="openCreate">+ 新增商品</NButton>
      </template>
    </PageHeader>

    <!-- 筛选 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput
          v-model:value="searchInput"
          placeholder="商品名称"
          clearable
          style="width: 220px"
          @keyup.enter="applyFilters"
        />
        <NSelect
          v-model:value="categoryInput"
          :options="categoryOptions"
          :loading="categoriesQuery.isLoading.value"
          placeholder="分类"
          clearable
          style="width: 160px"
        />
        <NSelect
          v-model:value="statusInput"
          :options="statusOptions"
          placeholder="状态"
          clearable
          style="width: 140px"
        />
        <NButton type="primary" ghost @click="applyFilters">查询</NButton>
        <NButton @click="resetFilters">重置</NButton>
      </NSpace>
    </div>

    <!-- 工具栏 -->
    <div class="mb-2 flex items-center justify-between">
      <NSpace>
        <NButton size="small" :loading="statusMutation.isPending.value" @click="batchOffline">
          批量下架
        </NButton>
      </NSpace>
      <span class="text-xs text-text-tertiary">共 {{ total }} 条</span>
    </div>

    <!-- 表格 -->
    <div class="rounded-lg border border-rose-border bg-white">
      <NSpin :show="productsQuery.isLoading.value">
        <NDataTable
          v-model:checked-row-keys="checkedRowKeys"
          remote
          :columns="columns"
          :data="rows"
          :row-key="(row: Product) => row.id"
          :bordered="false"
          :pagination="pagination"
          :scroll-x="1200"
        />
      </NSpin>

      <div v-if="productsQuery.isError.value" class="p-4 text-center text-sm text-red-600">
        加载失败: {{ productsQuery.error.value?.message }}
        <NButton size="tiny" text type="primary" class="ml-2" @click="productsQuery.refetch()">
          重试
        </NButton>
      </div>
    </div>

    <!-- 编辑/新增抽屉 -->
    <ProductEditDrawer
      v-model:show="drawerShow"
      :product-id="editingId"
      @saved="handleSaved"
    />
  </section>
</template>
