<script setup lang="ts">
import { useDialog, useMessage, NButton, NSpace } from "naive-ui";
import { useRouter } from "vue-router";
import { BRAND } from "@/theme";

const message = useMessage();
const dialog = useDialog();
const router = useRouter();

// 深色 Hero 背景上的 ghost 按钮文字色，Naive UI 的 color prop 不接受 CSS 变量，必须传真实色值
const cream = BRAND.cream;

function handleToast() {
  message.success("欢迎来到暧希曦商城后台 🍓");
}

function handleConfirm() {
  dialog.warning({
    title: "确认操作",
    content: "是否前往商品列表？",
    positiveText: "前往",
    negativeText: "取消",
    onPositiveClick: () => {
      void router.push("/product/list");
    },
  });
}
</script>

<template>
  <section class="p-8">
    <!-- 品牌欢迎卡片 -->
    <div
      class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 p-8 text-cream shadow-lg"
    >
      <div class="relative z-10 max-w-2xl">
        <div class="mb-2 flex items-center gap-2 text-sm opacity-90">
          <span class="inline-block h-1.5 w-1.5 rounded-full bg-rose-soft" />
          AOXIXI · ADMIN
        </div>
        <h1 class="text-3xl font-bold tracking-wide">暧希曦商城后台</h1>
        <p class="mt-3 text-base opacity-90">
          可爱风格服装的品牌电商社区平台。让每个热爱可爱风格的女孩，找到属于自己的穿搭灵感与情感归属。
        </p>
        <NSpace class="mt-6">
          <NButton type="primary" size="medium" @click="router.push('/workbench/dashboard')">
            查看数据看板 →
          </NButton>
          <NButton ghost size="medium" :color="cream" @click="handleToast">
            体验消息提示
          </NButton>
          <NButton ghost size="medium" :color="cream" @click="handleConfirm">
            体验对话框
          </NButton>
        </NSpace>
      </div>

      <!-- 装饰花纹 -->
      <div
        class="absolute -right-12 -bottom-16 h-64 w-64 rounded-full bg-rose-soft opacity-15 blur-2xl"
      />
      <div
        class="absolute -top-8 right-20 h-32 w-32 rounded-full bg-brand-200 opacity-30 blur-xl"
      />
    </div>

    <!-- 三大模块快捷入口 -->
    <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
      <div
        class="cursor-pointer rounded-xl border border-rose-border bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
        @click="router.push('/product/list')"
      >
        <div class="text-2xl">🌸</div>
        <div class="mt-2 text-base font-semibold text-text-primary">商品管理</div>
        <p class="mt-1 text-sm text-text-secondary">维护自有品牌服装的全生命周期</p>
      </div>
      <div
        class="cursor-pointer rounded-xl border border-rose-border bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
        @click="router.push('/content/post')"
      >
        <div class="text-2xl">💕</div>
        <div class="mt-2 text-base font-semibold text-text-primary">穿搭广场</div>
        <p class="mt-1 text-sm text-text-secondary">审核 UGC 内容，维护社区氛围</p>
      </div>
      <div
        class="cursor-pointer rounded-xl border border-rose-border bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
        @click="router.push('/marketing/checkin')"
      >
        <div class="text-2xl">🎁</div>
        <div class="mt-2 text-base font-semibold text-text-primary">签到积分</div>
        <p class="mt-1 text-sm text-text-secondary">配置激励规则，提升用户粘性</p>
      </div>
    </div>
  </section>
</template>
