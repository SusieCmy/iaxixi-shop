<script setup lang="ts">
defineProps<{
  title: string;
  description?: string;
}>();
</script>

<template>
  <header class="mb-4 flex items-end justify-between gap-4 border-b border-rose-border pb-3">
    <div>
      <h1 class="flex items-center gap-2 text-xl font-semibold text-text-primary">
        <span class="inline-block h-5 w-1 rounded-full bg-brand-500" />
        {{ title }}
      </h1>
      <p v-if="description" class="mt-1.5 pl-3 text-sm text-text-secondary">{{ description }}</p>
    </div>
    <div class="flex shrink-0 items-center gap-2">
      <slot name="extra" />
    </div>
  </header>
</template>
