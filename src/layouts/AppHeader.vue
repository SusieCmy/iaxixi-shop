<script setup lang="ts">
import { computed, h, watch, type Component } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  NAvatar,
  NBreadcrumb,
  NBreadcrumbItem,
  NButton,
  NDropdown,
  NIcon,
  useDialog,
  useMessage,
  type DropdownOption,
} from "naive-ui";
import { LogOutOutline, PersonCircleOutline, ReorderThreeOutline } from "@vicons/ionicons5";
import { appMenu, type AppMenuItem } from "@/layouts/menu";
import { BRAND } from "@/theme";
import { useUserStore } from "@/stores";
import { useMeQuery, queryClient } from "@/api";

const props = defineProps<{ collapsed: boolean }>();
const emit = defineEmits<{ "update:collapsed": [value: boolean] }>();

const route = useRoute();
const router = useRouter();
const dialog = useDialog();
const message = useMessage();
const userStore = useUserStore();

// 已登录 -> 拉一次 me，刷新本地缓存（角色/头像可能后台被修改）
const meQuery = useMeQuery(() => userStore.isAuthenticated);
watch(
  () => meQuery.data.value,
  (next) => {
    if (next) {
      userStore.updateUser({
        id: next.id,
        username: next.username,
        realName: next.realName,
        avatar: next.avatar,
        role: next.role,
      });
    }
  },
);

const displayName = computed(() => userStore.displayName);
const avatarText = computed(() => displayName.value.charAt(0) || "管");

function findMenuPath(items: AppMenuItem[], targetKey: string): AppMenuItem[] | null {
  for (const item of items) {
    if (item.key === targetKey) return [item];
    if (item.children) {
      const sub = findMenuPath(item.children, targetKey);
      if (sub) return [item, ...sub];
    }
  }
  return null;
}

const breadcrumb = computed<AppMenuItem[]>(() => {
  const path = findMenuPath(appMenu, route.path);
  if (path) return path;
  const title = (route.meta?.title as string | undefined) ?? "";
  return title ? [{ key: route.path, label: title }] : [];
});

function renderIcon(icon: Component) {
  return () => h(NIcon, null, { default: () => h(icon) });
}

const userOptions: DropdownOption[] = [
  {
    key: "profile",
    label: "个人信息",
    icon: renderIcon(PersonCircleOutline),
  },
  { type: "divider", key: "d1" },
  {
    key: "logout",
    label: "退出登录",
    icon: renderIcon(LogOutOutline),
  },
];

function handleUserSelect(key: string) {
  if (key === "profile") {
    message.info("个人信息（示例）");
  } else if (key === "logout") {
    dialog.warning({
      title: "退出登录",
      content: "确认要退出当前登录吗？",
      positiveText: "退出",
      negativeText: "取消",
      onPositiveClick: () => {
        userStore.clearSession();
        queryClient.clear();
        message.success("已退出登录");
        void router.replace({ name: "login" });
      },
    });
  }
}

function goto(item: AppMenuItem) {
  if (item.key.startsWith("/")) void router.push(item.key);
}
</script>

<template>
  <header class="flex h-14 shrink-0 items-center gap-3 border-b border-rose-border bg-white px-4">
    <NButton
      quaternary
      circle
      :title="props.collapsed ? '展开菜单' : '折叠菜单'"
      @click="emit('update:collapsed', !props.collapsed)"
    >
      <template #icon>
        <NIcon :component="ReorderThreeOutline" :size="20" />
      </template>
    </NButton>

    <NBreadcrumb>
      <NBreadcrumbItem
        v-for="(item, i) in breadcrumb"
        :key="item.key"
        :clickable="i < breadcrumb.length - 1 && item.key.startsWith('/')"
        @click="i < breadcrumb.length - 1 ? goto(item) : null"
      >
        {{ item.label }}
      </NBreadcrumbItem>
    </NBreadcrumb>

    <div class="flex-1" />

    <NDropdown trigger="click" :options="userOptions" @select="handleUserSelect">
      <button
        class="flex cursor-pointer items-center gap-2 rounded-full px-1.5 py-0.5 hover:bg-rose-soft"
      >
        <NAvatar
          round
          :size="32"
          :color="BRAND.primary"
          :src="userStore.user?.avatar || undefined"
        >
          {{ avatarText }}
        </NAvatar>
        <span class="pr-1 text-sm text-text-primary">{{ displayName }}</span>
      </button>
    </NDropdown>
  </header>
</template>
