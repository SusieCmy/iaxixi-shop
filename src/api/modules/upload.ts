// 文件上传 API
// - 对接 /upload/image（multipart/form-data）与 /upload/:id（DELETE）
// - 不使用 vue-query 缓存（上传是命令式动作，由组件直接调用）

import { http } from "../http";

export interface UploadResult {
  id: string;
  url: string;
  fileName: string;
  fileSize: number;
}

export const uploadApi = {
  /**
   * 上传图片到七牛云
   * @param file 浏览器 File 对象
   */
  image: (file: File): Promise<UploadResult> => {
    const form = new FormData();
    form.append("file", file);
    return http.post<UploadResult>("/upload/image", form);
  },

  /**
   * 删除已上传的文件（同步删除七牛对象）
   * @param id UploadEntity.id
   */
  remove: (id: string): Promise<void> => http.del<void>(`/upload/${id}`),
};
