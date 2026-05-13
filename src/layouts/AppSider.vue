<script setup lang="ts">
import { computed, h, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { NIcon, NLayoutSider, NMenu, type MenuOption } from "naive-ui";
import { AppsOutline } from "@vicons/ionicons5";
import { appMenu, type AppMenuItem } from "@/layouts/menu";

const props = defineProps<{
  collapsed?: boolean;
}>();

const emit = defineEmits<{
  "update:collapsed": [value: boolean];
}>();

const route = useRoute();
const router = useRouter();

const internalCollapsed = ref(props.collapsed ?? false);
watch(
  () => props.collapsed,
  (v) => {
    if (v !== undefined) internalCollapsed.value = v;
  },
);
function handleCollapse(value: boolean) {
  internalCollapsed.value = value;
  emit("update:collapsed", value);
}

function renderIcon(icon: AppMenuItem["icon"]) {
  if (!icon) return undefined;
  return () => h(NIcon, null, { default: () => h(icon) });
}

function toMenuOptions(items: AppMenuItem[]): MenuOption[] {
  return items.map((item) => ({
    label: item.label,
    key: item.key,
    icon: renderIcon(item.icon),
    children: item.children ? toMenuOptions(item.children) : undefined,
  }));
}

const menuOptions = computed(() => toMenuOptions(appMenu));

function findParentKeys(
  items: AppMenuItem[],
  targetKey: string,
  ancestors: string[] = [],
): string[] | null {
  for (const item of items) {
    if (item.key === targetKey) return ancestors;
    if (item.children) {
      const found = findParentKeys(item.children, targetKey, [...ancestors, item.key]);
      if (found) return found;
    }
  }
  return null;
}

const activeKey = computed(() => route.path);
const expandedKeys = ref<string[]>(findParentKeys(appMenu, route.path) ?? []);

watch(
  () => route.path,
  (path) => {
    const parents = findParentKeys(appMenu, path);
    if (parents) {
      for (const key of parents) {
        if (!expandedKeys.value.includes(key)) expandedKeys.value.push(key);
      }
    }
  },
);

function handleSelect(key: string) {
  if (key.startsWith("/")) void router.push(key);
}
</script>

<template>
  <NLayoutSider
    bordered
    collapse-mode="width"
    :width="220"
    :collapsed-width="64"
    :collapsed="internalCollapsed"
    :native-scrollbar="false"
    @update:collapsed="handleCollapse"
  >
    <div
      class="flex h-14 items-center gap-2 border-b border-rose-border bg-brand-900 px-4"
      :class="{ 'justify-center px-0': internalCollapsed }"
    >
      <div
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-500 text-white shadow-sm"
      >
        <NIcon :component="AppsOutline" :size="18" />
      </div>
      <span v-if="!internalCollapsed" class="truncate text-base font-semibold text-cream tracking-wide">
        暧希曦后台
      </span>
    </div>

    <NMenu
      :value="activeKey"
      :options="menuOptions"
      :expanded-keys="expandedKeys"
      :collapsed="internalCollapsed"
      :collapsed-width="64"
      :collapsed-icon-size="22"
      :root-indent="18"
      :indent="24"
      @update:value="handleSelect"
      @update:expanded-keys="(keys) => (expandedKeys = keys)"
    />
  </NLayoutSider>
</template>
