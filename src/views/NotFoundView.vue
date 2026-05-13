<script setup lang="ts">
import { RouterLink } from "vue-router";
</script>

<template>
  <section class="flex flex-col items-center justify-center gap-3 p-12">
    <h1 class="text-5xl font-bold text-text-primary">404</h1>
    <p class="text-text-secondary">你访问的页面不存在。</p>
    <RouterLink to="/" class="text-brand-500 hover:underline"> 返回首页 </RouterLink>
  </section>
</template>
