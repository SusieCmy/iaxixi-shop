<script setup lang="ts">
// 商品评价管理 —— 对接 /admin/review/*
// 功能：列表查询 / 商家回复 / 隐藏-显示 / 删除（自动重算评分）
import { computed, h, reactive, ref } from "vue";
import {
  NButton,
  NDataTable,
  NDrawer,
  NDrawerContent,
  NImage,
  NInput,
  NInputNumber,
  NRate,
  NSelect,
  NSpace,
  NSpin,
  NSwitch,
  NTag,
  useDialog,
  useMessage,
  type DataTableColumns,
  type PaginationProps,
  type SelectOption,
} from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import {
  useDeleteReviewMutation,
  useReviewReplyMutation,
  useReviewStatusMutation,
  useReviewsQuery,
  type ReviewItem,
  type ReviewListQuery,
} from "@/api";
import { formatDateTime } from "@/utils/format";

const message = useMessage();
const dialog = useDialog();

const params = reactive<ReviewListQuery>({
  page: 1,
  pageSize: 10,
});

const keywordInput = ref("");
const ratingInput = ref<number | null>(null);
const statusInput = ref<number | null>(null);
const hasImageOnly = ref(false);

const reviewsQuery = useReviewsQuery(() => params);
const replyMutation = useReviewReplyMutation();
const statusMutation = useReviewStatusMutation();
const deleteMutation = useDeleteReviewMutation();

const rows = computed<ReviewItem[]>(() => reviewsQuery.data.value?.list ?? []);
const total = computed(() => reviewsQuery.data.value?.total ?? 0);

const ratingOptions: SelectOption[] = [1, 2, 3, 4, 5].map((v) => ({
  value: v,
  label: `${v} 星`,
}));

const statusOptions: SelectOption[] = [
  { value: 1, label: "显示" },
  { value: 0, label: "隐藏" },
];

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
  params.keyword = keywordInput.value || undefined;
  params.rating = ratingInput.value ?? undefined;
  params.status = statusInput.value ?? undefined;
  params.hasImage = hasImageOnly.value ? 1 : undefined;
  params.page = 1;
}

function resetFilters() {
  keywordInput.value = "";
  ratingInput.value = null;
  statusInput.value = null;
  hasImageOnly.value = false;
  applyFilters();
}

// ========================= 回复抽屉 =========================
const replyShow = ref(false);
const replyTarget = ref<ReviewItem | null>(null);
const replyText = ref("");

function openReply(row: ReviewItem) {
  replyTarget.value = row;
  replyText.value = row.reply ?? "";
  replyShow.value = true;
}

function submitReply() {
  if (!replyTarget.value) return;
  if (!replyText.value.trim()) {
    message.warning("请输入回复内容");
    return;
  }
  replyMutation.mutate(
    { id: replyTarget.value.id, reply: replyText.value.trim() },
    {
      onSuccess: () => {
        message.success("已回复");
        replyShow.value = false;
      },
    },
  );
}

// ========================= 操作 =========================
function toggleStatus(row: ReviewItem) {
  const next = row.status === 1 ? 0 : 1;
  statusMutation.mutate(
    { id: row.id, status: next },
    {
      onSuccess: () => message.success(next === 1 ? "已显示" : "已隐藏"),
    },
  );
}

function deleteReview(row: ReviewItem) {
  dialog.error({
    title: "删除评价",
    content: "删除后将自动重算商品评分，确认删除？",
    positiveText: "删除",
    negativeText: "取消",
    onPositiveClick: () => {
      deleteMutation.mutate(row.id, {
        onSuccess: () => message.success("已删除"),
      });
    },
  });
}

// ========================= 列定义 =========================
const columns: DataTableColumns<ReviewItem> = [
  {
    title: "商品",
    key: "productName",
    minWidth: 220,
    render: (row) =>
      h("div", { class: "flex items-center gap-3" }, [
        row.productCover
          ? h(NImage, {
              src: row.productCover,
              width: 40,
              height: 40,
              objectFit: "cover",
              previewDisabled: true,
              style: "border-radius: 6px; overflow: hidden;",
            })
          : h(
              "div",
              {
                class:
                  "flex h-10 w-10 items-center justify-center rounded bg-rose-soft text-xs text-text-tertiary",
              },
              "无图",
            ),
        h("div", { class: "min-w-0 flex-1" }, [
          h("div", { class: "truncate font-medium text-text-primary" }, row.productName),
          h("div", { class: "text-xs text-text-tertiary" }, `ID: ${row.productId}`),
        ]),
      ]),
  },
  {
    title: "评价",
    key: "content",
    minWidth: 320,
    render: (row) =>
      h("div", { class: "flex flex-col gap-1" }, [
        h(NRate, { value: row.rating, size: "small", readonly: true, allowHalf: false }),
        h(
          "div",
          { class: "text-sm text-text-primary" },
          row.content || h("span", { class: "text-text-tertiary" }, "（无文字评价）"),
        ),
        row.images.length
          ? h(
              NSpace,
              { size: 4 },
              () =>
                row.images.slice(0, 5).map((url) =>
                  h(NImage, {
                    src: url,
                    width: 56,
                    height: 56,
                    objectFit: "cover",
                    style: "border-radius: 4px;",
                  }),
                ),
            )
          : null,
        row.reply
          ? h(
              "div",
              {
                class: "rounded bg-rose-soft/40 px-2 py-1 text-xs text-text-secondary",
              },
              `商家回复：${row.reply}`,
            )
          : null,
      ]),
  },
  {
    title: "用户",
    key: "user",
    width: 140,
    render: (row) =>
      h("div", { class: "flex flex-col" }, [
        h(
          "span",
          { class: "text-sm text-text-primary" },
          row.isAnonymous ? "匿名用户" : row.user.nickname || "未设置昵称",
        ),
        h("span", { class: "text-xs text-text-tertiary" }, formatDateTime(row.createdAt)),
      ]),
  },
  {
    title: "状态",
    key: "status",
    width: 80,
    render: (row) =>
      h(
        NTag,
        {
          type: row.status === 1 ? "success" : "warning",
          size: "small",
          bordered: false,
        },
        () => (row.status === 1 ? "显示" : "隐藏"),
      ),
  },
  {
    title: "操作",
    key: "actions",
    width: 200,
    fixed: "right",
    render: (row) =>
      h(NSpace, { size: 4 }, () => [
        h(
          NButton,
          { size: "tiny", text: true, type: "primary", onClick: () => openReply(row) },
          () => (row.reply ? "修改回复" : "回复"),
        ),
        h(
          NButton,
          {
            size: "tiny",
            text: true,
            type: row.status === 1 ? "warning" : "success",
            onClick: () => toggleStatus(row),
          },
          () => (row.status === 1 ? "隐藏" : "显示"),
        ),
        h(
          NButton,
          { size: "tiny", text: true, type: "error", onClick: () => deleteReview(row) },
          () => "删除",
        ),
      ]),
  },
];
</script>

<template>
  <section class="p-6">
    <PageHeader
      title="商品评价"
      description="管理用户评价：商家回复、隐藏违规内容、删除并自动重算商品评分缓存。"
    >
      <template #extra>
        <NButton :loading="reviewsQuery.isFetching.value" @click="reviewsQuery.refetch()">
          刷新
        </NButton>
      </template>
    </PageHeader>

    <!-- 筛选 -->
    <div class="mb-3 rounded-lg border border-rose-border bg-white p-3">
      <NSpace>
        <NInput
          v-model:value="keywordInput"
          placeholder="搜索评价内容"
          clearable
          style="width: 220px"
          @keyup.enter="applyFilters"
        />
        <NInputNumber
          v-model:value="params.productId as any"
          placeholder="商品 ID"
          :show-button="false"
          clearable
          style="width: 130px"
        />
        <NSelect
          v-model:value="ratingInput"
          :options="ratingOptions"
          placeholder="评分"
          clearable
          style="width: 110px"
        />
        <NSelect
          v-model:value="statusInput"
          :options="statusOptions"
          placeholder="状态"
          clearable
          style="width: 110px"
        />
        <div class="flex items-center gap-2 text-sm text-text-secondary">
          <span>仅看带图</span>
          <NSwitch v-model:value="hasImageOnly" />
        </div>
        <NButton type="primary" ghost @click="applyFilters">查询</NButton>
        <NButton @click="resetFilters">重置</NButton>
      </NSpace>
    </div>

    <!-- 表格 -->
    <div class="rounded-lg border border-rose-border bg-white">
      <NSpin :show="reviewsQuery.isLoading.value">
        <NDataTable
          remote
          :columns="columns"
          :data="rows"
          :row-key="(r: ReviewItem) => r.id"
          :bordered="false"
          :pagination="pagination"
          :scroll-x="1100"
        />
      </NSpin>
    </div>

    <!-- 回复抽屉 -->
    <NDrawer v-model:show="replyShow" :width="480" placement="right">
      <NDrawerContent title="商家回复" closable>
        <div v-if="replyTarget" class="mb-4 rounded border border-rose-border bg-rose-soft/30 p-3">
          <NRate :value="replyTarget.rating" size="small" readonly :allow-half="false" />
          <div class="mt-1 text-sm text-text-primary">
            {{ replyTarget.content || "（无文字评价）" }}
          </div>
        </div>
        <NInput
          v-model:value="replyText"
          type="textarea"
          :autosize="{ minRows: 4, maxRows: 8 }"
          placeholder="请输入回复内容（最多 1024 字）"
          maxlength="1024"
          show-count
        />
        <template #footer>
          <NSpace>
            <NButton @click="replyShow = false">取消</NButton>
            <NButton
              type="primary"
              :loading="replyMutation.isPending.value"
              @click="submitReply"
            >
              发布回复
            </NButton>
          </NSpace>
        </template>
      </NDrawerContent>
    </NDrawer>
  </section>
</template>
