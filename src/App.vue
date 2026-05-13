<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterView, useRoute, useRouter } from "vue-router";
import {
  NConfigProvider,
  NDialogProvider,
  NLoadingBarProvider,
  NMessageProvider,
  NNotificationProvider,
  dateZhCN,
  zhCN,
} from "naive-ui";
import AppLayout from "@/layouts/AppLayout.vue";
import AppBootstrap from "@/layouts/AppBootstrap.vue";
import { naiveThemeOverrides } from "@/theme";

const route = useRoute();
const router = useRouter();

// 路由首次解析前不渲染任何布局，避免刷新时先闪一下错误的布局
// （vue-router 在 isReady 前 route.meta 为空，会被误判为非 standalone）
const routerReady = ref(false);
void router.isReady().then(() => {
  routerReady.value = true;
});

// 登录页等独立路由不渲染主布局
const isStandalone = computed(() => !!route.meta?.standalone);
</script>

<template>
  <NConfigProvider :locale="zhCN" :date-locale="dateZhCN" :theme-overrides="naiveThemeOverrides">
    <NLoadingBarProvider>
      <NMessageProvider>
        <NDialogProvider>
          <NNotificationProvider>
            <AppBootstrap>
              <template v-if="routerReady">
                <template v-if="isStandalone">
                  <RouterView v-slot="{ Component }">
                    <Suspense>
                      <component :is="Component" />
                      <template #fallback>
                        <div class="p-4 text-text-secondary">加载中…</div>
                      </template>
                    </Suspense>
                  </RouterView>
                </template>
                <AppLayout v-else />
              </template>
              <!-- 路由就绪前的占位，避免闪烁 -->
              <div v-else class="flex h-screen items-center justify-center bg-cream">
                <div class="text-text-secondary">加载中…</div>
              </div>
            </AppBootstrap>
          </NNotificationProvider>
        </NDialogProvider>
      </NMessageProvider>
    </NLoadingBarProvider>
  </NConfigProvider>
</template>
