import { ref, watch, type Ref } from "vue";

/**
 * 把响应式 ref 与 localStorage 绑定：
 * - 初始值从 localStorage 读取（读不到或 JSON 解析失败则回退到 defaultValue）
 * - 值变化时自动写回（深度侦听）
 */
export function useStorage<T>(key: string, defaultValue: T): Ref<T> {
  const read = (): T => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;
      return JSON.parse(raw) as T;
    } catch {
      return defaultValue;
    }
  };

  const state = ref(read()) as Ref<T>;

  watch(
    state,
    (value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // quota 超限 / SSR 等情况静默忽略
      }
    },
    { deep: true },
  );

  return state;
}
