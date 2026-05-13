<script setup lang="ts">
// 单图上传组件
// - v-model: 图片 URL（string）
// - 选中文件 → 校验 → 上传 → 写入 v-model
// - 删除：清空 v-model，若 autoDelete 则尝试调后端
import { ref } from "vue";
import { NIcon, NImage, NSpin, NUpload, NUploadDragger, useMessage, type UploadCustomRequestOptions } from "naive-ui";
import { CloudUploadOutline, CloseCircle } from "@vicons/ionicons5";
import { useUpload } from "@/composables/useUpload";

const props = withDefaults(
  defineProps<{
    /** 单图 URL */
    modelValue?: string;
    /** 单文件大小上限（MB） */
    maxSizeMB?: number;
    /** 删除时是否调用后端 DELETE /upload/:id */
    autoDelete?: boolean;
    /** 预览尺寸（px） */
    size?: number;
    /** 提示文案 */
    hint?: string;
  }>(),
  {
    modelValue: "",
    maxSizeMB: 10,
    autoDelete: false,
    size: 120,
    hint: "建议尺寸 800×800，JPG/PNG/WebP，≤10MB",
  },
);

const emit = defineEmits<{
  "update:modelValue": [v: string];
  uploaded: [url: string];
}>();

const message = useMessage();
const { uploading, validateFile, upload, removeByUrl } = useUpload({
  maxSizeMB: props.maxSizeMB,
  autoDelete: props.autoDelete,
});

const hovering = ref(false);

async function handleRequest({ file, onFinish, onError }: UploadCustomRequestOptions) {
  const raw = file.file;
  if (!raw) {
    onError();
    return;
  }
  const err = validateFile(raw);
  if (err) {
    message.error(err);
    onError();
    return;
  }
  try {
    const result = await upload(raw);
    emit("update:modelValue", result.url);
    emit("uploaded", result.url);
    onFinish();
  } catch (e) {
    // 全局 errorReporter 已弹消息
    console.warn("[ImageUpload] upload failed:", e);
    onError();
  }
}

async function handleRemove(e: MouseEvent) {
  e.stopPropagation();
  const url = props.modelValue;
  emit("update:modelValue", "");
  if (url) await removeByUrl(url);
}
</script>

<template>
  <div class="inline-block">
    <!-- 已有图片：预览 + 悬浮删除 -->
    <div
      v-if="modelValue"
      class="group relative inline-block overflow-hidden rounded border border-rose-border bg-white"
      :style="{ width: `${size}px`, height: `${size}px` }"
      @mouseenter="hovering = true"
      @mouseleave="hovering = false"
    >
      <NImage
        :src="modelValue"
        :width="size"
        :height="size"
        object-fit="cover"
        preview-disabled
        style="display: block;"
      />
      <button
        v-show="hovering"
        type="button"
        class="absolute inset-0 flex cursor-pointer items-center justify-center bg-anchor/55 text-white"
        @click="handleRemove"
      >
        <NIcon :component="CloseCircle" :size="28" />
      </button>
    </div>

    <!-- 上传入口 -->
    <NUpload
      v-else
      :show-file-list="false"
      :custom-request="handleRequest"
      accept="image/jpeg,image/png,image/gif,image/webp"
      :disabled="uploading"
    >
      <NUploadDragger
        :style="{ width: `${size}px`, height: `${size}px`, padding: '8px' }"
        class="flex flex-col items-center justify-center"
      >
        <NSpin :show="uploading">
          <div class="flex flex-col items-center justify-center text-text-secondary">
            <NIcon :component="CloudUploadOutline" :size="28" />
            <span class="mt-1 text-xs">点击或拖拽上传</span>
          </div>
        </NSpin>
      </NUploadDragger>
    </NUpload>

    <p v-if="hint" class="mt-1 text-xs text-text-tertiary" :style="{ maxWidth: `${size * 2}px` }">
      {{ hint }}
    </p>
  </div>
</template>
