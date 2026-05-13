<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  NButton,
  NCard,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  useMessage,
  type FormInst,
  type FormRules,
} from "naive-ui";
import { LockClosedOutline, PersonOutline } from "@vicons/ionicons5";
import { useLoginMutation, type AdminLoginPayload } from "@/api";
import { useUserStore } from "@/stores";
import { BRAND } from "@/theme";

const router = useRouter();
const route = useRoute();
const message = useMessage();
const userStore = useUserStore();

const formRef = ref<FormInst | null>(null);
const model = reactive<AdminLoginPayload>({
  username: "",
  password: "",
});

const rules: FormRules = {
  username: [{ required: true, message: "请输入账号", trigger: ["blur", "input"] }],
  password: [
    { required: true, message: "请输入密码", trigger: ["blur", "input"] },
    { min: 6, max: 64, message: "密码长度 6-64", trigger: "blur" },
  ],
};

const loginMutation = useLoginMutation();

function handleSubmit(e: MouseEvent) {
  e.preventDefault();
  formRef.value?.validate((errors) => {
    if (errors) return;
    loginMutation.mutate(model, {
      onSuccess: (data) => {
        userStore.setSession(data);
        message.success(`欢迎回来，${data.user.realName || data.user.username}`);
        // 优先回跳登录前页面，否则进入首页
        const redirect = (route.query.redirect as string | undefined) || "/";
        void router.replace(redirect);
      },
      onError: (err) => {
        // 全局 errorReporter 已弹 message，这里仅打印便于排错
        console.warn("[login] failed:", err);
      },
    });
  });
}
</script>

<template>
  <div
    class="flex h-screen items-center justify-center bg-gradient-to-br from-rose-soft to-cream px-4"
  >
    <NCard
      class="w-full max-w-md shadow-lg"
      :bordered="false"
      content-style="padding: 32px;"
    >
      <div class="mb-6 flex flex-col items-center">
        <div
          class="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-md"
          :style="{ background: BRAND.primary }"
        >
          暧
        </div>
        <h1 class="text-xl font-semibold text-text-primary">暧希曦后台</h1>
        <p class="mt-1 text-sm text-text-secondary">请使用管理员账号登录</p>
      </div>

      <NForm
        ref="formRef"
        :model="model"
        :rules="rules"
        label-placement="top"
        size="large"
        @keyup.enter="handleSubmit($event as unknown as MouseEvent)"
      >
        <NFormItem label="账号" path="username">
          <NInput
            v-model:value="model.username"
            placeholder="请输入账号"
            clearable
            :input-props="{ autocomplete: 'username' }"
          >
            <template #prefix>
              <NIcon :component="PersonOutline" />
            </template>
          </NInput>
        </NFormItem>

        <NFormItem label="密码" path="password">
          <NInput
            v-model:value="model.password"
            type="password"
            placeholder="请输入密码"
            show-password-on="click"
            :input-props="{ autocomplete: 'current-password' }"
          >
            <template #prefix>
              <NIcon :component="LockClosedOutline" />
            </template>
          </NInput>
        </NFormItem>

        <NButton
          type="primary"
          block
          size="large"
          :loading="loginMutation.isPending.value"
          @click="handleSubmit"
        >
          登录
        </NButton>
      </NForm>

      <p class="mt-6 text-center text-xs text-text-secondary">
        © {{ new Date().getFullYear() }} 暧希曦 · 后台管理系统
      </p>
    </NCard>
  </div>
</template>
