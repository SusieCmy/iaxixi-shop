<script setup lang="ts">
import { computed, h, reactive, ref } from "vue";
import {
  NButton,
  NDataTable,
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
  useProductMutation,
  useProductsQuery,
} from "@/api";
import { PRODUCT_STATUS, type Product, type ProductStatus } from "@/types";
import { formatMoney, formatNumber } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();

// 查询参数 (reactive 对象,vue-query 会自动响应变化)
const params = reactive<{
  page: number;
  pageSize: number;
  keyword?: string;
  categoryId?: string;
  status?: ProductStatus;
}>({
  page: 1,
  pageSize: 10,
});

// 查询输入框暂存 (避免每次按键都触发请求)
const searchInput = ref("");
const categoryInput = ref<string | null>(null);
const statusInput = ref<ProductStatus | null>(null);

const checkedRowKeys = ref<Array<string | number>>([]);

// ========================= vue-query =========================
const productsQuery = useProductsQuery(() => params);
const categoriesQuery = useCategoriesQuery();
const productMutation = useProductMutation();
const deleteMutation = useDeleteProductMutation();

const categoryOptions = computed<SelectOption[]>(() =>
  (categoriesQuery.data.value ?? [])
    .filter((c) => c.parentId !== null)
    .map((c) => ({ value: c.id, label: c.name })),
);

const statusOptions: SelectOption[] = Object.entries(PRODUCT_STATUS).map(([value, label]) => ({
  value,
  label,
}));

const rows = computed<Product[]>(() => productsQuery.data.value?.list ?? []);
const total = computed(() => productsQuery.data.value?.total ?? 0);

const pagination = computed<PaginationProps>(() => ({
  page: params.page,
  pageSize: params.pageSize,
  itemCount: total.value,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  onChange: (page: number) => {
    params.page = page;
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
  const next: ProductStatus = row.status === "online" ? "offline" : "online";
  dialog.warning({
    title: next === "online" ? "上架商品" : "下架商品",
    content: `确认将「${row.name}」${next === "online" ? "上架" : "下架"}吗?`,
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: () => {
      productMutation.mutate(
        { id: row.id, data: { status: next } },
        {
          onSuccess: () => message.success("操作成功"),
        },
      );
    },
  });
}

function deleteProduct(row: Product) {
  dialog.error({
    title: "删除商品",
    content: `删除后无法恢复,确认删除「${row.name}」吗?`,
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
    content: `确认批量下架 ${checkedRowKeys.value.length} 件商品?`,
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: async () => {
      await Promise.all(
        checkedRowKeys.value.map((id) =>
          productMutation.mutateAsync({ id: String(id), data: { status: "offline" } }),
        ),
      );
      checkedRowKeys.value = [];
      message.success("批量下架完成");
    },
  });
}

// ========================= 列定义 =========================
const statusType: Record<ProductStatus, "success" | "warning" | "default"> = {
  online: "success",
  offline: "warning",
  draft: "default",
};

const columns: DataTableColumns<Product> = [
  { type: "selection" },
  {
    title: "商品",
    key: "name",
    minWidth: 240,
    render: (row) =>
      h("div", { class: "flex items-center gap-3" }, [
        h("span", { class: "text-2xl" }, row.cover),
        h("div", { class: "flex flex-col" }, [
          h("span", { class: "font-medium text-text-primary" }, row.name),
          h("span", { class: "text-xs text-text-tertiary" }, row.id),
        ]),
      ]),
  },
  { title: "分类", key: "categoryName", width: 100 },
  { title: "售价", key: "price", width: 110, render: (row) => formatMoney(row.price) },
  { title: "库存", key: "stock", width: 100, render: (row) => formatNumber(row.stock) },
  { title: "销量", key: "sales", width: 100, render: (row) => formatNumber(row.sales) },
  {
    title: "标签",
    key: "tags",
    width: 120,
    render: (row) =>
      row.tags.length
        ? h(NSpace, { size: 4 }, () =>
            row.tags.map((t) => h(NTag, { size: "small", bordered: false, type: "info" }, () => t)),
          )
        : h("span", { class: "text-text-tertiary" }, "-"),
  },
  {
    title: "状态",
    key: "status",
    width: 90,
    render: (row) =>
      h(NTag, { type: statusType[row.status], size: "small", bordered: false }, () => PRODUCT_STATUS[row.status]),
  },
  {
    title: "操作",
    key: "actions",
    width: 200,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("编辑（演示）") }, () => "编辑"),
        h(
          NButton,
          { size: "tiny", text: true, type: row.status === "online" ? "warning" : "success", onClick: () => toggleStatus(row) },
          () => (row.status === "online" ? "下架" : "上架"),
        ),
        h(NButton, { size: "tiny", text: true, type: "error", onClick: () => deleteProduct(row) }, () => "删除"),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="商品列表" description="管理所有上架/下架/草稿状态的商品 · 已接入 vue-query 全局请求层。">
      <template #extra>
        <NButton :loading="productsQuery.isFetching.value" @click="productsQuery.refetch()">
          刷新
        </NButton>
        <NButton @click="message.info('导出（演示）')">导出</NButton>
        <NButton type="primary" @click="message.info('新增商品（演示）')">+ 新增商品</NButton>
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
        <NButton size="small" :loading="productMutation.isPending.value" @click="batchOffline">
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
          :scroll-x="1100"
        />
      </NSpin>

      <div v-if="productsQuery.isError.value" class="p-4 text-center text-sm text-red-600">
        加载失败: {{ productsQuery.error.value?.message }}
        <NButton size="tiny" text type="primary" class="ml-2" @click="productsQuery.refetch()">
          重试
        </NButton>
      </div>
    </div>
  </section>
</template>
