<script setup lang="ts">
// 多图上传组件
// - v-model: 图片 URL 数组（string[]）
// - 支持选中多个文件批量上传；上限通过 max prop 控制
// - 删除单张：splice 出数组，autoDelete 时调后端
// - 拖拽不在本版本范围（保持简单）
import { computed, ref } from "vue";
import {
  NIcon,
  NImage,
  NSpin,
  NUpload,
  NUploadDragger,
  useMessage,
  type UploadCustomRequestOptions,
} from "naive-ui";
import { CloudUploadOutline, CloseCircle } from "@vicons/ionicons5";
import { useUpload } from "@/composables/useUpload";

const props = withDefaults(
  defineProps<{
    modelValue?: string[];
    /** 最多张数 */
    max?: number;
    maxSizeMB?: number;
    autoDelete?: boolean;
    /** 缩略图边长 px */
    size?: number;
    hint?: string;
  }>(),
  {
    modelValue: () => [],
    max: 9,
    maxSizeMB: 10,
    autoDelete: false,
    size: 96,
    hint: "最多 9 张，JPG/PNG/WebP，单张 ≤10MB",
  },
);

const emit = defineEmits<{
  "update:modelValue": [v: string[]];
}>();

const message = useMessage();
const { uploading, validateFile, upload, removeByUrl } = useUpload({
  maxSizeMB: props.maxSizeMB,
  autoDelete: props.autoDelete,
});

const hoveringIdx = ref<number | null>(null);

const reached = computed(() => props.modelValue.length >= props.max);

async function handleRequest({ file, onFinish, onError }: UploadCustomRequestOptions) {
  const raw = file.file;
  if (!raw) {
    onError();
    return;
  }
  if (reached.value) {
    message.warning(`最多上传 ${props.max} 张`);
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
    emit("update:modelValue", [...props.modelValue, result.url]);
    onFinish();
  } catch (e) {
    console.warn("[ImageListUpload] upload failed:", e);
    onError();
  }
}

async function handleRemove(idx: number, e: MouseEvent) {
  e.stopPropagation();
  const url = props.modelValue[idx];
  const next = [...props.modelValue];
  next.splice(idx, 1);
  emit("update:modelValue", next);
  if (url) await removeByUrl(url);
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center gap-2">
      <!-- 已上传图片缩略图 -->
      <div
        v-for="(url, idx) in modelValue"
        :key="url + idx"
        class="group relative overflow-hidden rounded border border-rose-border bg-white"
        :style="{ width: `${size}px`, height: `${size}px` }"
        @mouseenter="hoveringIdx = idx"
        @mouseleave="hoveringIdx = null"
      >
        <NImage
          :src="url"
          :width="size"
          :height="size"
          object-fit="cover"
          preview-disabled
          style="display: block;"
        />
        <button
          v-show="hoveringIdx === idx"
          type="button"
          class="absolute inset-0 flex cursor-pointer items-center justify-center bg-anchor/55 text-white"
          @click="handleRemove(idx, $event)"
        >
          <NIcon :component="CloseCircle" :size="22" />
        </button>
      </div>

      <!-- 上传入口（未达上限时显示） -->
      <NUpload
        v-if="!reached"
        :show-file-list="false"
        :custom-request="handleRequest"
        accept="image/jpeg,image/png,image/gif,image/webp"
        :disabled="uploading"
        multiple
      >
        <NUploadDragger
          :style="{ width: `${size}px`, height: `${size}px`, padding: '4px' }"
          class="flex flex-col items-center justify-center"
        >
          <NSpin :show="uploading">
            <div class="flex flex-col items-center justify-center text-text-secondary">
              <NIcon :component="CloudUploadOutline" :size="22" />
              <span class="mt-1 text-xs">添加</span>
            </div>
          </NSpin>
        </NUploadDragger>
      </NUpload>
    </div>

    <p v-if="hint" class="mt-1 text-xs text-text-tertiary">
      {{ hint }} · 已上传 {{ modelValue.length }} / {{ max }}
    </p>
  </div>
</template>
