<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { useMessage } from "naive-ui";
import { setupAuthBridge, setupHttpErrorReporter, queryClient } from "@/api";
import { useUserStore } from "@/stores";

// 必须在 Naive UI Provider 内部调用，挂载错误上报与 401 处理
const message = useMessage();
const router = useRouter();
const userStore = useUserStore();

onMounted(() => {
  setupHttpErrorReporter((err) => {
    // 401 不在这里弹消息（http 层已通过 onUnauthorized 处理），其余错误统一提示
    if (err.code === 401) return;
    message.error(err.message);
  });

  setupAuthBridge({
    getToken: () => userStore.token,
    onUnauthorized: () => {
      userStore.clearSession();
      queryClient.clear();
      const current = router.currentRoute.value;
      if (current.name !== "login") {
        void router.replace({
          name: "login",
          query: current.fullPath !== "/" ? { redirect: current.fullPath } : undefined,
        });
      }
    },
  });
});
</script>

<template>
  <slot />
</template>
