<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NSpace,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
  type RowKey,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockCategories } from "@/mocks/products";
import type { ProductCategory } from "@/types";
import { formatDate, formatNumber } from "@/utils/format";

interface CategoryRow extends ProductCategory {
  children?: CategoryRow[];
}

const message = useMessage();
const dialog = useDialog();

const data = ref<ProductCategory[]>([...mockCategories]);

const tree = computed<CategoryRow[]>(() => {
  const roots: CategoryRow[] = data.value
    .filter((c) => c.parentId === null)
    .map((c) => ({ ...c, children: [] }));
  const map = new Map(roots.map((r) => [r.id, r]));
  data.value
    .filter((c) => c.parentId !== null)
    .forEach((c) => {
      const parent = map.get(c.parentId!);
      if (parent && parent.children) parent.children.push({ ...c });
    });
  return roots;
});

function deleteCategory(row: CategoryRow) {
  if (row.productCount > 0) {
    message.warning(`「${row.name}」下还有 ${row.productCount} 件商品,无法删除`);
    return;
  }
  dialog.error({
    title: "删除分类",
    content: `确认删除分类「${row.name}」?`,
    positiveText: "确认删除",
    negativeText: "取消",
    onPositiveClick: () => {
      data.value = data.value.filter((c) => c.id !== row.id);
      message.success("已删除");
    },
  });
}

const columns: DataTableColumns<CategoryRow> = [
  {
    title: "分类名称",
    key: "name",
    minWidth: 220,
    render: (row) =>
      h("div", { class: "flex items-center gap-2" }, [
        h("span", { class: "text-xl" }, row.cover),
        h("span", { class: "font-medium text-text-primary" }, row.name),
      ]),
  },
  { title: "排序", key: "sort", width: 80 },
  {
    title: "商品数",
    key: "productCount",
    width: 100,
    render: (row) =>
      h(NTag, { size: "small", type: "info", bordered: false }, () => formatNumber(row.productCount)),
  },
  { title: "创建时间", key: "createdAt", width: 140, render: (row) => formatDate(row.createdAt) },
  {
    title: "操作",
    key: "actions",
    width: 200,
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        row.parentId === null
          ? h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("新增子分类（演示）") }, () => "+ 子分类")
          : null,
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("编辑（演示）") }, () => "编辑"),
        h(NButton, { size: "tiny", text: true, type: "error", onClick: () => deleteCategory(row) }, () => "删除"),
      ]),
  },
];

const rowKey: RowKey = (row) => (row as CategoryRow).id;
</script>

<template>
  <section class="p-6">
    <PageHeader title="商品分类" description="管理三级分类结构,支持拖拽排序与启用/禁用。">
      <template #extra>
        <NButton type="primary" @click="message.info('新增一级分类（演示）')">+ 新增一级分类</NButton>
      </template>
    </PageHeader>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="tree"
        :row-key="rowKey"
        :bordered="false"
        :default-expand-all="true"
      />
    </div>
  </section>
</template>
