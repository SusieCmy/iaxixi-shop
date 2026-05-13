<script setup lang="ts">
import { computed } from "vue";
import { NIcon } from "naive-ui";
import { TrendingDownOutline, TrendingUpOutline } from "@vicons/ionicons5";

const props = defineProps<{
  label: string;
  value: string;
  delta?: number;
  hint?: string;
}>();

const positive = computed(() => (props.delta ?? 0) >= 0);
</script>

<template>
  <div
    class="rounded-lg border border-rose-border bg-white p-4 shadow-sm transition hover:shadow-md hover:border-brand-300"
  >
    <div class="text-sm text-text-secondary">{{ label }}</div>
    <div class="mt-2 text-2xl font-semibold text-text-primary">{{ value }}</div>
    <div v-if="delta !== undefined" class="mt-2 flex items-center gap-1 text-xs">
      <NIcon :size="14" :color="positive ? '#16a34a' : '#dc2626'">
        <TrendingUpOutline v-if="positive" />
        <TrendingDownOutline v-else />
      </NIcon>
      <span :class="positive ? 'text-green-600' : 'text-red-600'">
        {{ positive ? "+" : "" }}{{ delta.toFixed(1) }}%
      </span>
      <span class="text-text-tertiary">{{ hint }}</span>
    </div>
  </div>
</template>
