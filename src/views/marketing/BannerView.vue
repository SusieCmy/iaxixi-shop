<script setup lang="ts">
import { h, ref } from "vue";
import {
  NButton,
  NDataTable,
  NSpace,
  NSwitch,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockBanners } from "@/mocks/marketing";
import { BANNER_STATUS, type Banner } from "@/types";
import { formatDate } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();
const data = ref<Banner[]>([...mockBanners]);

function toggleStatus(row: Banner, value: boolean) {
  row.status = value ? "online" : "offline";
  message.success(value ? "已上线" : "已下线");
}

function deleteBanner(row: Banner) {
  dialog.error({
    title: "删除 Banner",
    content: `确认删除「${row.title}」?`,
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: () => {
      data.value = data.value.filter((b) => b.id !== row.id);
      message.success("已删除");
    },
  });
}

const columns: DataTableColumns<Banner> = [
  { title: "排序", key: "sort", width: 70 },
  {
    title: "封面",
    key: "cover",
    width: 80,
    render: (row) =>
      h(
        "div",
        {
          class: "flex h-10 w-10 items-center justify-center rounded bg-rose text-2xl",
        },
        row.cover,
      ),
  },
  { title: "标题", key: "title", minWidth: 220 },
  { title: "跳转链接", key: "link", width: 160, render: (row) => h("code", { class: "text-xs text-text-secondary" }, row.link) },
  { title: "开始", key: "startAt", width: 110, render: (row) => formatDate(row.startAt) },
  { title: "结束", key: "endAt", width: 110, render: (row) => formatDate(row.endAt) },
  {
    title: "状态",
    key: "status",
    width: 130,
    render: (row) =>
      h(NSwitch, {
        value: row.status === "online",
        "checked-value": true,
        "unchecked-value": false,
        size: "small",
        onUpdateValue: (v: boolean) => toggleStatus(row, v),
      }),
  },
  {
    title: "操作",
    key: "actions",
    width: 180,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 6 }, () => [
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("编辑（演示）") }, () => "编辑"),
        h(NButton, { size: "tiny", text: true, onClick: () => message.info("移动位置（演示）") }, () => "排序"),
        h(NButton, { size: "tiny", text: true, type: "error", onClick: () => deleteBanner(row) }, () => "删除"),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="Banner 管理" description="管理 APP 首页轮播图,支持排序与上下线。">
      <template #extra>
        <NButton type="primary" @click="message.info('新增 Banner（演示）')">+ 新增 Banner</NButton>
      </template>
    </PageHeader>

    <div class="mb-3 flex items-center justify-between rounded-lg border border-rose-border bg-white p-3 text-sm text-text-secondary">
      <span>
        当前在线 Banner:
        <NTag size="small" type="success" :bordered="false" class="ml-1">
          {{ data.filter((b) => b.status === "online").length }}
        </NTag>
        / 总数 {{ data.length }}
      </span>
      <span class="text-xs text-text-tertiary">提示: 建议同时在线不超过 5 张以避免首屏过重。</span>
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="data"
        :row-key="(row: Banner) => row.id"
        :bordered="false"
        :pagination="false"
        :scroll-x="1100"
      />
    </div>
  </section>
</template>
