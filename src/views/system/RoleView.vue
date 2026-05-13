<script setup lang="ts">
import { h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NSpace,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockRoles } from "@/mocks/system";
import type { Role } from "@/types";
import { formatDate } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();
const data = ref<Role[]>([...mockRoles]);

function deleteRole(row: Role) {
  if (row.code === "super_admin") {
    message.warning("超级管理员角色不可删除");
    return;
  }
  if (row.userCount > 0) {
    message.warning(`「${row.name}」下还有 ${row.userCount} 个用户,无法删除`);
    return;
  }
  dialog.error({
    title: "删除角色",
    content: `确认删除角色「${row.name}」?`,
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: () => {
      data.value = data.value.filter((r) => r.id !== row.id);
      message.success("已删除");
    },
  });
}

const columns: DataTableColumns<Role> = [
  {
    title: "角色名称",
    key: "name",
    width: 160,
    render: (row) =>
      h("div", { class: "flex flex-col" }, [
        h("span", { class: "text-sm font-medium text-text-primary" }, row.name),
        h("code", { class: "text-xs text-text-tertiary" }, row.code),
      ]),
  },
  { title: "描述", key: "description", minWidth: 240 },
  {
    title: "权限",
    key: "permissions",
    minWidth: 280,
    render: (row) =>
      row.permissions.includes("*")
        ? h(NTag, { type: "error", size: "small", bordered: false }, () => "全部权限")
        : h(
            NSpace,
            { size: 4 },
            () => row.permissions.slice(0, 4).map((p) => h(NTag, { size: "tiny", bordered: false }, () => p)),
          ),
  },
  {
    title: "用户数",
    key: "userCount",
    width: 90,
    render: (row) => h(NTag, { size: "small", type: "info", bordered: false }, () => row.userCount),
  },
  { title: "创建时间", key: "createdAt", width: 120, render: (row) => formatDate(row.createdAt) },
  {
    title: "操作",
    key: "actions",
    width: 200,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("编辑权限（演示）") }, () => "编辑权限"),
        h(NButton, { size: "tiny", text: true, onClick: () => message.info("分配用户（演示）") }, () => "分配用户"),
        h(NButton, { size: "tiny", text: true, type: "error", onClick: () => deleteRole(row) }, () => "删除"),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="角色权限" description="管理后台角色与权限,支持细粒度模块授权。">
      <template #extra>
        <NButton type="primary" @click="message.info('新建角色（演示）')">+ 新建角色</NButton>
      </template>
    </PageHeader>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="data"
        :row-key="(row: Role) => row.id"
        :bordered="false"
        :pagination="false"
        :scroll-x="1100"
      />
    </div>
  </section>
</template>
