// 图片上传通用逻辑
// - 上传调用 /upload/image
// - 维护内部 url↔id 映射；编辑场景下回填的 URL 没有 id，删除时仅做前端 detach
// - autoDelete=true 时尝试调后端删除接口（仅对本次会话上传的图片有效）
import { ref } from "vue";
import { uploadApi, type UploadResult } from "@/api";

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/gif", "image/webp"];

export interface UseUploadOptions {
  /** 单文件大小上限（MB），默认 10 */
  maxSizeMB?: number;
  /** 删除时是否调用后端 DELETE /upload/:id（默认 false） */
  autoDelete?: boolean;
}

export interface UseUploadReturn {
  uploading: ReturnType<typeof ref<boolean>>;
  /** 本次会话内 url → uploadId 的映射（用于 autoDelete） */
  validateFile: (file: File) => string | null;
  upload: (file: File) => Promise<UploadResult>;
  /** 删除：如果 url 在本次会话上传过且开启 autoDelete，调后端；否则什么都不做 */
  removeByUrl: (url: string) => Promise<void>;
}

export function useUpload(options: UseUploadOptions = {}): UseUploadReturn {
  const { maxSizeMB = 10, autoDelete = false } = options;
  const uploading = ref(false);
  const urlToId = new Map<string, string>();

  function validateFile(file: File): string | null {
    if (!ALLOWED_MIME.includes(file.type)) {
      return "仅支持 JPG/PNG/GIF/WebP 格式";
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `文件大小不能超过 ${maxSizeMB}MB`;
    }
    return null;
  }

  async function upload(file: File): Promise<UploadResult> {
    uploading.value = true;
    try {
      const result = await uploadApi.image(file);
      urlToId.set(result.url, result.id);
      return result;
    } finally {
      uploading.value = false;
    }
  }

  async function removeByUrl(url: string): Promise<void> {
    if (!autoDelete) return;
    const id = urlToId.get(url);
    if (!id) return; // 回填的旧 URL，没有 id，无法精准删除
    try {
      await uploadApi.remove(id);
      urlToId.delete(url);
    } catch {
      // 删除失败不阻断 UI，已通过全局 errorReporter 上报
    }
  }

  return { uploading, validateFile, upload, removeByUrl };
}
