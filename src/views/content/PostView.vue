<script setup lang="ts">
import { computed, h, ref } from "vue";
import {
  NBadge,
  NButton,
  NDataTable,
  NInput,
  NSpace,
  NTabs,
  NTab,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import { mockPosts } from "@/mocks/posts";
import { POST_STATUS, type CommunityPost, type PostStatus } from "@/types";
import { formatDateTime, formatNumber } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();
const data = ref<CommunityPost[]>([...mockPosts]);

type TabKey = "all" | PostStatus;
const activeTab = ref<TabKey>("pending");
const search = ref("");

const counts = computed(() => {
  const map: Record<TabKey, number> = {
    all: data.value.length,
    published: 0,
    pending: 0,
    rejected: 0,
    hidden: 0,
  };
  data.value.forEach((p) => {
    map[p.status]++;
  });
  return map;
});

const filtered = computed(() =>
  data.value.filter((p) => {
    if (activeTab.value !== "all" && p.status !== activeTab.value) return false;
    if (search.value && !p.content.includes(search.value) && !p.authorName.includes(search.value)) return false;
    return true;
  }),
);

function approve(row: CommunityPost) {
  row.status = "published";
  message.success(`「${row.authorName}」的穿搭已通过审核`);
}

function reject(row: CommunityPost) {
  dialog.warning({
    title: "拒绝该穿搭",
    content: "确认拒绝该穿搭?用户会收到通知。",
    positiveText: "拒绝",
    negativeText: "取消",
    onPositiveClick: () => {
      row.status = "rejected";
      message.success("已拒绝");
    },
  });
}

function hide(row: CommunityPost) {
  dialog.warning({
    title: "隐藏该穿搭",
    content: "隐藏后该穿搭不会再出现在广场,确认?",
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: () => {
      row.status = "hidden";
      message.success("已隐藏");
    },
  });
}

const statusType: Record<PostStatus, "success" | "warning" | "error" | "default"> = {
  published: "success",
  pending: "warning",
  rejected: "error",
  hidden: "default",
};

const columns: DataTableColumns<CommunityPost> = [
  {
    title: "穿搭内容",
    key: "content",
    minWidth: 360,
    render: (row) =>
      h("div", { class: "flex items-start gap-3" }, [
        h(
          "div",
          {
            class:
              "flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-100 to-rose text-3xl",
          },
          row.cover,
        ),
        h("div", { class: "flex flex-1 flex-col gap-1" }, [
          h("div", { class: "flex items-center gap-2" }, [
            h("span", { class: "text-base" }, row.authorAvatar),
            h("span", { class: "text-sm font-medium text-text-primary" }, row.authorName),
          ]),
          h("p", { class: "line-clamp-2 text-sm text-text-secondary" }, row.content),
          h(
            "div",
            { class: "flex flex-wrap gap-1" },
            row.tags.map((t) => h(NTag, { size: "tiny", bordered: false, type: "info" }, () => t)),
          ),
        ]),
      ]),
  },
  {
    title: "互动",
    key: "likes",
    width: 120,
    render: (row) =>
      h("div", { class: "flex flex-col text-xs text-text-secondary" }, [
        h("span", null, `❤️ ${formatNumber(row.likes)}`),
        h("span", null, `💬 ${formatNumber(row.comments)}`),
      ]),
  },
  {
    title: "状态",
    key: "status",
    width: 100,
    render: (row) => h(NTag, { type: statusType[row.status], size: "small", bordered: false }, () => POST_STATUS[row.status]),
  },
  { title: "发布时间", key: "publishedAt", width: 160, render: (row) => formatDateTime(row.publishedAt) },
  {
    title: "操作",
    key: "actions",
    width: 220,
    fixed: "right",
    render: (row) => {
      const actions = [
        h(NButton, { size: "tiny", text: true, type: "primary", onClick: () => message.info("查看详情（演示）") }, () => "详情"),
      ];
      if (row.status === "pending") {
        actions.unshift(
          h(NButton, { size: "tiny", text: true, type: "success", onClick: () => approve(row) }, () => "通过"),
          h(NButton, { size: "tiny", text: true, type: "error", onClick: () => reject(row) }, () => "拒绝"),
        );
      } else if (row.status === "published") {
        actions.push(h(NButton, { size: "tiny", text: true, type: "warning", onClick: () => hide(row) }, () => "隐藏"));
      }
      return h(NSpace, { size: 6 }, () => actions);
    },
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="穿搭广场" description="审核用户发布的穿搭内容,维护社区氛围。">
      <template #extra>
        <NTag size="small" type="warning" :bordered="false" round>
          待审核: {{ counts.pending }} 条
        </NTag>
      </template>
    </PageHeader>

    <!-- Tabs -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white px-3">
      <NTabs v-model:value="activeTab" type="line" animated>
        <NTab name="all">
          全部
          <NBadge :value="counts.all" :max="999" class="ml-2" :color="'#94a3b8'" />
        </NTab>
        <NTab v-for="(label, key) in POST_STATUS" :key="key" :name="key">
          {{ label }}
          <NBadge :value="counts[key as PostStatus]" :max="999" class="ml-2" :color="'#94a3b8'" />
        </NTab>
      </NTabs>
    </div>

    <!-- 搜索 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NInput v-model:value="search" placeholder="作者或内容关键词" clearable style="width: 300px" />
    </div>

    <div class="rounded-lg border border-rose-border bg-white">
      <NDataTable
        :columns="columns"
        :data="filtered"
        :row-key="(row: CommunityPost) => row.id"
        :bordered="false"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1100"
      />
    </div>
  </section>
</template>
