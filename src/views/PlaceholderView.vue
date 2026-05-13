<script setup lang="ts">
import { useRoute } from "vue-router";
const route = useRoute();
</script>

<template>
  <section class="mx-auto max-w-5xl p-6">
    <h1 class="text-2xl font-bold text-text-primary">
      {{ route.meta?.title ?? "页面" }}
    </h1>
    <p class="mt-2 text-text-secondary">
      这里是「{{ route.meta?.title }}」的占位内容，后续接入具体业务。
    </p>
  </section>
</template>
