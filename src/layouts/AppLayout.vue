<script setup lang="ts">
import { RouterView } from "vue-router";
import { NLayout, NLayoutContent, useMessage } from "naive-ui";
import AppSider from "@/layouts/AppSider.vue";
import AppHeader from "@/layouts/AppHeader.vue";
import { useStorage } from "@/composables/useStorage";
import { setupHttpErrorReporter } from "@/api";

const collapsed = useStorage("app:sider-collapsed", false);

// 在 Provider 内部注入全局错误报告器,HTTP 失败时统一弹 message
const message = useMessage();
setupHttpErrorReporter((err) => {
  message.error(err.message);
});
</script>

<template>
  <NLayout has-sider class="h-screen">
    <AppSider v-model:collapsed="collapsed" />
    <NLayout>
      <AppHeader v-model:collapsed="collapsed" />
      <NLayoutContent class="bg-cream" content-style="min-height: 100%;">
        <RouterView v-slot="{ Component }">
          <Suspense>
            <component :is="Component" />
            <template #fallback>
              <div class="p-4 text-text-secondary">加载中…</div>
            </template>
          </Suspense>
        </RouterView>
      </NLayoutContent>
    </NLayout>
  </NLayout>
</template>
