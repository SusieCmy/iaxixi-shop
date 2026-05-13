<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NInput,
  NSelect,
  NSpace,
  NSwitch,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
  type SelectOption,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockDictionaries } from "@/mocks/system";
import type { DictionaryItem } from "@/types";

const message = useMessage();
const dialog = useDialog();
const data = ref<DictionaryItem[]>([...mockDictionaries]);
const search = ref("");
const groupFilter = ref<string | null>(null);

const groupOptions = computed<SelectOption[]>(() => {
  const set = new Map<string, string>();
  data.value.forEach((d) => set.set(d.groupCode, d.groupName));
  return Array.from(set.entries()).map(([value, label]) => ({ value, label: `${label} (${value})` }));
});

const filtered = computed(() =>
  data.value.filter((d) => {
    if (search.value && !d.label.includes(search.value) && !d.code.includes(search.value)) return false;
    if (groupFilter.value && d.groupCode !== groupFilter.value) return false;
    return true;
  }),
);

function toggleEnabled(row: DictionaryItem, v: boolean) {
  row.enabled = v;
  message.success(v ? "已启用" : "已禁用");
}

function deleteItem(row: DictionaryItem) {
  dialog.error({
    title: "删除字典项",
    content: `确认删除字典项「${row.label}」?`,
    positiveText: "确认删除",
    negativeText: "取消",
    onPositiveClick: () => {
      data.value = data.value.filter((d) => d.id !== row.id);
      message.success("已删除");
    },
  });
}

const columns: DataTableColumns<DictionaryItem> = [
  {
    title: "字典组",
    key: "groupName",
    width: 180,
    render: (row) =>
      h("div", { class: "flex flex-col" }, [
        h("span", { class: "text-sm text-text-primary" }, row.groupName),
        h("code", { class: "text-xs text-text-tertiary" }, row.groupCode),
      ]),
  },
  { title: "编码", key: "code", width: 130, render: (row) => h("code", { class: "text-xs text-text-secondary" }, row.code) },
  { title: "标签", key: "label", minWidth: 160 },
  { title: "排序", key: "sort", width: 80 },
  {
    title: "启用",
    key: "enabled",
    width: 100,
    render: (row) =>
      h(NSwitch, {
        value: row.enabled,
        size: "small",
        onUpdateValue: (v: boolean) => toggleEnabled(row, v),
      }),
  },
  {
    title: "操作",
    key: "actions",
    width: 160,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("编辑（演示）") }, () => "编辑"),
        h(NButton, { size: "tiny", text: true, type: "error", onClick: () => deleteItem(row) }, () => "删除"),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="数据字典" description="维护系统枚举值与下拉项,APP/后台均会消费字典数据。">
      <template #extra>
        <NButton @click="message.info('新增字典组（演示）')">+ 字典组</NButton>
        <NButton type="primary" @click="message.info('新增字典项（演示）')">+ 字典项</NButton>
      </template>
    </PageHeader>

    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NSelect
          v-model:value="groupFilter"
          :options="groupOptions"
          placeholder="选择字典组"
          clearable
          style="width: 240px"
        />
        <NInput v-model:value="search" placeholder="编码 / 标签" clearable style="width: 200px" />
        <NTag v-if="groupFilter" type="info" :bordered="false" size="small" class="ml-1">
          当前组: {{ data.find((d) => d.groupCode === groupFilter)?.groupName }}
        </NTag>
      </NSpace>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: DictionaryItem) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 15 }"
      />
    </div>
  </section>
</template>
