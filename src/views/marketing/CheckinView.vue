<script setup lang="ts">
import { reactive, ref } from "vue";
import {
  NButton,
  NCard,
  NDivider,
  NForm,
  NFormItem,
  NIcon,
  NInputNumber,
  NSpace,
  NSwitch,
  useMessage,
} from "naive-ui";
import { AddOutline, GiftOutline, TrashOutline } from "@vicons/ionicons5";
import PageHeader from "@/components/PageHeader.vue";
import { mockCheckinConfig } from "@/mocks/marketing";
import type { CheckinRule } from "@/types";

const message = useMessage();
const config = reactive({ ...mockCheckinConfig, rules: [...mockCheckinConfig.rules] });
const dirty = ref(false);

function markDirty() {
  dirty.value = true;
}

function addRule() {
  const lastDay = config.rules[config.rules.length - 1]?.day ?? 0;
  config.rules.push({ day: lastDay + 1, points: 10, isBonus: true });
  markDirty();
}

function removeRule(idx: number) {
  config.rules.splice(idx, 1);
  markDirty();
}

function save() {
  message.success("签到规则已保存");
  dirty.value = false;
}

function reset() {
  config.dailyBasePoints = mockCheckinConfig.dailyBasePoints;
  config.enableContinuous = mockCheckinConfig.enableContinuous;
  config.rules.splice(0, config.rules.length, ...mockCheckinConfig.rules.map((r) => ({ ...r })));
  dirty.value = false;
  message.info("已重置");
}
</script>

<template>
  <section class="p-6">
    <PageHeader title="签到配置" description="配置每日签到奖励与连续签到加成规则,所有改动需保存后生效。">
      <template #extra>
        <NButton :disabled="!dirty" @click="reset">重置</NButton>
        <NButton type="primary" :disabled="!dirty" @click="save">保存配置</NButton>
      </template>
    </PageHeader>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <!-- 基础配置 -->
      <NCard title="基础配置" size="small" class="lg:col-span-1">
        <NForm label-placement="top">
          <NFormItem label="每日签到基础积分">
            <NInputNumber
              v-model:value="config.dailyBasePoints"
              :min="0"
              :max="100"
              style="width: 100%"
              @update:value="markDirty"
            />
          </NFormItem>
          <NFormItem label="启用连续签到加成">
            <NSwitch v-model:value="config.enableContinuous" @update:value="markDirty" />
            <span class="ml-3 text-xs text-text-tertiary">关闭后,所有签到只按基础积分发放</span>
          </NFormItem>
        </NForm>

        <NDivider />
        <div class="rounded-md bg-rose-50 p-3 text-xs text-rose-700">
          <NIcon :component="GiftOutline" class="mr-1" />
          示例:基础 5 分 + 连续 7 天加成 20 分 = 第 7 天可获 25 分。
        </div>
      </NCard>

      <!-- 连续签到规则 -->
      <NCard title="连续签到规则" size="small" class="lg:col-span-2">
        <template #header-extra>
          <NButton size="small" type="primary" ghost :disabled="!config.enableContinuous" @click="addRule">
            <template #icon>
              <NIcon :component="AddOutline" />
            </template>
            添加一条
          </NButton>
        </template>

        <div v-if="!config.enableContinuous" class="rounded-md bg-rose-soft p-4 text-center text-sm text-text-tertiary">
          连续签到加成已关闭,以下规则不会生效
        </div>

        <div v-for="(rule, idx) in config.rules" :key="idx" class="mb-3 flex items-center gap-3">
          <span class="w-12 text-sm text-text-secondary">第</span>
          <NInputNumber
            :value="rule.day"
            :min="1"
            :max="365"
            size="small"
            style="width: 100px"
            @update:value="(v: number | null) => { if (v !== null) { rule.day = v; markDirty(); } }"
          />
          <span class="text-sm text-text-secondary">天可获</span>
          <NInputNumber
            :value="rule.points"
            :min="0"
            :max="1000"
            size="small"
            style="width: 110px"
            @update:value="(v: number | null) => { if (v !== null) { rule.points = v; markDirty(); } }"
          />
          <span class="text-sm text-text-secondary">积分</span>
          <NSpace size="small" class="ml-auto">
            <NSwitch v-model:value="rule.isBonus" size="small" @update:value="markDirty" />
            <span class="text-xs text-text-tertiary">额外加成</span>
            <NButton size="tiny" type="error" text @click="removeRule(idx)">
              <NIcon :component="TrashOutline" />
            </NButton>
          </NSpace>
        </div>
      </NCard>
    </div>
  </section>
</template>
