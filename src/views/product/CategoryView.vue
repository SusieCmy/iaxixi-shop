<script setup lang="ts">
// 商品分类管理 —— 对接 /admin/category/*
// - 列表：含商品计数
// - 新增 / 编辑 / 删除（删除前后端会校验是否有商品引用）
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSpace,
  NSpin,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
  type FormInst,
  type FormRules,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import {
  useCategoriesQuery,
  useCategoryMutation,
  useDeleteCategoryMutation,
  type CategoryPayload,
} from "@/api";
import type { ProductCategory } from "@/types";
import { formatDate, formatNumber } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();

const categoriesQuery = useCategoriesQuery();
const categoryMutation = useCategoryMutation();
const deleteMutation = useDeleteCategoryMutation();

const rows = computed<ProductCategory[]>(() => categoriesQuery.data.value ?? []);

// ========================= 抽屉表单 =========================
const drawerShow = ref(false);
const editingId = ref<string | null>(null);
const formRef = ref<FormInst | null>(null);
const model = ref<CategoryPayload>(emptyModel());

function emptyModel(): CategoryPayload {
  return { name: "", nameKey: "", icon: "", bgGradient: "", sortOrder: 0 };
}

const rules: FormRules = {
  name: [{ required: true, message: "请输入分类名称", trigger: ["blur", "input"] }],
  nameKey: [
    { required: true, message: "请输入 i18n key", trigger: ["blur", "input"] },
    {
      validator: (_r, v: string) => /^[\w.-]+$/.test(v),
      message: "仅允许字母、数字、点号、下划线、短横线",
      trigger: ["blur"],
    },
  ],
};

function openCreate() {
  editingId.value = null;
  model.value = emptyModel();
  drawerShow.value = true;
}

function openEdit(row: ProductCategory) {
  editingId.value = row.id;
  model.value = {
    name: row.name,
    nameKey: row.nameKey,
    icon: row.icon,
    bgGradient: row.bgGradient,
    sortOrder: row.sortOrder,
  };
  drawerShow.value = true;
}

function handleSave() {
  formRef.value?.validate((errors) => {
    if (errors) return;
    categoryMutation.mutate(
      { id: editingId.value ?? undefined, data: model.value },
      {
        onSuccess: () => {
          message.success(editingId.value ? "已保存" : "已创建");
          drawerShow.value = false;
        },
      },
    );
  });
}

function deleteCategory(row: ProductCategory) {
  if (row.productCount > 0) {
    message.warning(`「${row.name}」下还有 ${row.productCount} 件商品，无法删除`);
    return;
  }
  dialog.error({
    title: "删除分类",
    content: `确认删除分类「${row.name}」？`,
    positiveText: "确认删除",
    negativeText: "取消",
    onPositiveClick: () => {
      deleteMutation.mutate(row.id, {
        onSuccess: () => message.success("已删除"),
      });
    },
  });
}

// ========================= 列定义 =========================
const columns: DataTableColumns<ProductCategory> = [
  {
    title: "分类名称",
    key: "name",
    minWidth: 240,
    render: (row) =>
      h("div", { class: "flex items-center gap-2" }, [
        h("span", { class: "font-medium text-text-primary" }, row.name),
        h("span", { class: "text-xs text-text-tertiary" }, `#${row.nameKey}`),
      ]),
  },
  {
    title: "图标",
    key: "icon",
    width: 100,
    render: (row) =>
      row.icon
        ? h("code", { class: "text-xs text-text-secondary" }, row.icon)
        : h("span", { class: "text-text-tertiary" }, "-"),
  },
  { title: "排序", key: "sortOrder", width: 80 },
  {
    title: "商品数",
    key: "productCount",
    width: 100,
    render: (row) =>
      h(NTag, { size: "small", type: "info", bordered: false }, () =>
        formatNumber(row.productCount),
      ),
  },
  {
    title: "创建时间",
    key: "createdAt",
    width: 130,
    render: (row) => formatDate(row.createdAt),
  },
  {
    title: "操作",
    key: "actions",
    width: 160,
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(
          NButton,
          { size: "tiny", text: true, type: "primary", onClick: () => openEdit(row) },
          () => "编辑",
        ),
        h(
          NButton,
          { size: "tiny", text: true, type: "error", onClick: () => deleteCategory(row) },
          () => "删除",
        ),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="商品分类" description="管理商品的分类结构，与小程序首页/商品筛选共用。">
      <template #extra>
        <NButton :loading="categoriesQuery.isFetching.value" @click="categoriesQuery.refetch()">
          刷新
        </NButton>
        <NButton type="primary" @click="openCreate">+ 新增分类</NButton>
      </template>
    </PageHeader>

    <div class="rounded-lg border border-rose-border bg-white">
      <NSpin :show="categoriesQuery.isLoading.value">
        <NDataTable
          :columns="columns"
          :data="rows"
          :row-key="(row: ProductCategory) => row.id"
          :bordered="false"
        />
      </NSpin>

      <div v-if="categoriesQuery.isError.value" class="p-4 text-center text-sm text-red-600">
        加载失败: {{ categoriesQuery.error.value?.message }}
      </div>
    </div>

    <!-- 编辑/新增抽屉 -->
    <NDrawer v-model:show="drawerShow" :width="480" placement="right">
      <NDrawerContent :title="editingId ? '编辑分类' : '新增分类'" closable>
        <NForm ref="formRef" :model="model" :rules="rules" label-placement="top">
          <NFormItem label="分类名称" path="name">
            <NInput v-model:value="model.name" placeholder="如：裙装" maxlength="64" />
          </NFormItem>

          <NFormItem label="i18n key" path="nameKey">
            <NInput
              v-model:value="model.nameKey"
              placeholder="如：home.category.skirts"
              maxlength="64"
            />
          </NFormItem>

          <NFormItem label="图标名（uView Pro）">
            <NInput v-model:value="model.icon" placeholder="如：icon-skirt" />
          </NFormItem>

          <NFormItem label="背景渐变 CSS">
            <NInput
              v-model:value="model.bgGradient"
              placeholder="如：linear-gradient(135deg, #fadadd, #f9c0c8)"
            />
          </NFormItem>

          <NFormItem label="排序（越小越靠前）">
            <NInputNumber v-model:value="model.sortOrder" :min="0" :precision="0" class="!w-full" />
          </NFormItem>
        </NForm>

        <template #footer>
          <NSpace>
            <NButton @click="drawerShow = false">取消</NButton>
            <NButton
              type="primary"
              :loading="categoryMutation.isPending.value"
              @click="handleSave"
            >
              保存
            </NButton>
          </NSpace>
        </template>
      </NDrawerContent>
    </NDrawer>
  </section>
</template>
