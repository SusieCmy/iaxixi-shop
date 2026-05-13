// 用户/鉴权全局状态 —— Pinia store
// - 通过 pinia-plugin-persistedstate 自动持久化到 localStorage
// - 替代旧的 composables/useAuth.ts
import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { AdminUserInfo } from "@/api/modules/auth";

export const useUserStore = defineStore(
  "user",
  () => {
    const token = ref<string | null>(null);
    const user = ref<AdminUserInfo | null>(null);

    const isAuthenticated = computed(() => !!token.value);
    const displayName = computed(() => user.value?.realName || user.value?.username || "管理员");
    const role = computed(() => user.value?.role ?? "");

    function setSession(payload: { token: string; user: AdminUserInfo }) {
      token.value = payload.token;
      user.value = payload.user;
    }

    function clearSession() {
      token.value = null;
      user.value = null;
    }

    function updateUser(next: AdminUserInfo) {
      user.value = next;
    }

    return {
      // state
      token,
      user,
      // getters
      isAuthenticated,
      displayName,
      role,
      // actions
      setSession,
      clearSession,
      updateUser,
    };
  },
  {
    // 持久化到 localStorage，key=auth:user，仅持久化 token 与 user
    persist: {
      key: "auth:user",
      storage: localStorage,
      pick: ["token", "user"],
    },
  },
);
