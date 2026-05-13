<script setup lang="ts">
// 规格配置 + SKU 矩阵生成器
// - 顶部：维度定义区（可从"规格预设"导入，或手动加值；用 NDynamicTags 编辑）
// - 底部：SKU 表格（笛卡尔积），可批量按颜色填图、单条改价/库存
// - 维度变化时自动生成矩阵，已编辑过的同 attributes 行会被智能保留
import { computed, watch } from "vue";
import {
  NButton,
  NDataTable,
  NDropdown,
  NDynamicTags,
  NEmpty,
  NIcon,
  NInputNumber,
  NSelect,
  NSpace,
  NTag,
  useMessage,
  type DataTableColumns,
  type DropdownOption,
  type SelectOption,
} from "naive-ui";
import { AddCircleOutline, ColorPaletteOutline, TrashOutline } from "@vicons/ionicons5";
import ImageUpload from "@/components/ImageUpload.vue";
import { useSpecPresetsQuery } from "@/api";
import type { ProductSku, SpecOption } from "@/types";
import type { SkuMatrixItem } from "@/api";

const props = defineProps<{
  specOptions: SpecOption[];
  skus: SkuMatrixItem[];
  /** 已存在 SKU（来自详情接口），用于回填 id；新增时为空 */
  existingSkus?: ProductSku[];
  /** 默认价格，新生成的 SKU 使用 */
  defaultPrice?: number;
}>();

const emit = defineEmits<{
  "update:specOptions": [v: SpecOption[]];
  "update:skus": [v: SkuMatrixItem[]];
}>();

const message = useMessage();
const presetsQuery = useSpecPresetsQuery();

// ========================= 维度操作 =========================
const presetOptions = computed<DropdownOption[]>(() => {
  const list = presetsQuery.data.value ?? [];
  const usedNames = new Set(props.specOptions.map((s) => s.name));
  return list.map((p) => ({
    key: p.id,
    label: `${p.name}（${p.values.length}）`,
    disabled: usedNames.has(p.name),
    children: undefined,
  }));
});

function addPresetDimension(key: string) {
  const preset = (presetsQuery.data.value ?? []).find((p) => p.id === key);
  if (!preset) return;
  const next = [...props.specOptions, { name: preset.name, values: [...preset.values] }];
  emit("update:specOptions", next);
}

function addCustomDimension() {
  // 默认名称避重
  let base = "自定义维度";
  let i = 1;
  const names = new Set(props.specOptions.map((s) => s.name));
  while (names.has(base)) {
    base = `自定义维度${++i}`;
  }
  emit("update:specOptions", [...props.specOptions, { name: base, values: [] }]);
}

function removeDimension(idx: number) {
  const next = props.specOptions.filter((_, i) => i !== idx);
  emit("update:specOptions", next);
}

function updateDimensionValues(idx: number, values: string[]) {
  const next = props.specOptions.map((s, i) => (i === idx ? { ...s, values: dedupe(values) } : s));
  emit("update:specOptions", next);
}

function updateDimensionName(idx: number, name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  // 避免重名（除自己外）
  const others = props.specOptions.filter((_, i) => i !== idx);
  if (others.some((s) => s.name === trimmed)) {
    message.warning("维度名称已存在");
    return;
  }
  const next = props.specOptions.map((s, i) => (i === idx ? { ...s, name: trimmed } : s));
  emit("update:specOptions", next);
}

function dedupe(arr: string[]): string[] {
  return Array.from(new Set(arr.map((v) => v.trim()).filter(Boolean)));
}

// ========================= SKU 矩阵生成 =========================
/**
 * 监听 specOptions 变化，自动生成笛卡尔积；同 attributes 的旧行会被保留
 */
watch(
  () => props.specOptions,
  (opts) => {
    if (!opts.length) {
      // 无维度：保留单一"默认 SKU"（如已存在 1 行无 attributes 的，保留；否则给空）
      if (props.skus.length === 1 && Object.keys(props.skus[0].attributes ?? {}).length === 0) {
        return; // 已有默认行
      }
      emit("update:skus", [
        {
          skuName: "默认",
          price: props.defaultPrice ?? 0,
          stock: 0,
          attributes: {},
          image: "",
          skuCode: "",
        },
      ]);
      return;
    }

    // 任意维度的 values 为空时不生成（用户还在编辑）
    if (opts.some((o) => !o.values.length)) return;

    const combos = cartesian(opts.map((o) => o.values));
    // 用 attributes key 作为同一性判定
    const existing = new Map<string, SkuMatrixItem>();
    for (const s of props.skus) existing.set(attrsKey(opts, s.attributes ?? {}), s);

    const next: SkuMatrixItem[] = combos.map((combo) => {
      const attrs: Record<string, string> = {};
      opts.forEach((o, i) => (attrs[o.name] = combo[i]));
      const key = attrsKey(opts, attrs);
      const old = existing.get(key);
      const skuName = combo.join(" / ");
      if (old) {
        return { ...old, skuName, attributes: attrs };
      }
      return {
        skuName,
        price: props.defaultPrice ?? 0,
        stock: 0,
        attributes: attrs,
        image: "",
        skuCode: "",
      };
    });
    emit("update:skus", next);
  },
  { deep: true, immediate: true },
);

function cartesian<T>(arrays: T[][]): T[][] {
  if (!arrays.length) return [[]];
  return arrays.reduce<T[][]>(
    (acc, curr) => acc.flatMap((row) => curr.map((v) => [...row, v])),
    [[]],
  );
}

function attrsKey(opts: SpecOption[], attrs: Record<string, string>): string {
  return opts.map((o) => `${o.name}=${attrs[o.name] ?? ""}`).join("|");
}

// ========================= 批量按维度填图 =========================
const imageDimensionName = computed(() => props.specOptions[0]?.name ?? "");
const imageDimensionValues = computed<SelectOption[]>(() =>
  (props.specOptions[0]?.values ?? []).map((v) => ({ value: v, label: v })),
);

const batchFillTarget = ref<string | null>(null);
const batchFillUrl = ref<string>("");

function applyBatchImage(url: string) {
  if (!url || !batchFillTarget.value) return;
  if (!imageDimensionName.value) return;
  const dim = imageDimensionName.value;
  const value = batchFillTarget.value;
  const next = props.skus.map((s) => {
    if (s.attributes?.[dim] === value) {
      return { ...s, image: url };
    }
    return s;
  });
  emit("update:skus", next);
  message.success(`已将该图片应用到所有 ${dim}=${value} 的 SKU`);
  batchFillUrl.value = "";
}

import { ref } from "vue";

// ========================= SKU 表格编辑 =========================
function updateSkuField<K extends keyof SkuMatrixItem>(
  idx: number,
  field: K,
  value: SkuMatrixItem[K],
) {
  const next = props.skus.map((s, i) => (i === idx ? { ...s, [field]: value } : s));
  emit("update:skus", next);
}

const columns = computed<DataTableColumns<SkuMatrixItem>>(() => {
  const dimCols: DataTableColumns<SkuMatrixItem> = props.specOptions.map((opt) => ({
    title: opt.name,
    key: `attr_${opt.name}`,
    width: 110,
    render: (row) => row.attributes?.[opt.name] ?? "-",
  }));

  return [
    ...dimCols,
    {
      title: "SKU 编码",
      key: "skuCode",
      width: 140,
      render: (row, idx) =>
        h(NInput, {
          value: row.skuCode ?? "",
          size: "small",
          placeholder: "可选",
          onUpdateValue: (v: string) => updateSkuField(idx, "skuCode", v),
        }),
    },
    {
      title: "价格 ¥",
      key: "price",
      width: 110,
      render: (row, idx) =>
        h(NInputNumber, {
          value: row.price,
          size: "small",
          min: 0,
          precision: 2,
          showButton: false,
          onUpdateValue: (v: number | null) => updateSkuField(idx, "price", v ?? 0),
        }),
    },
    {
      title: "库存",
      key: "stock",
      width: 90,
      render: (row, idx) =>
        h(NInputNumber, {
          value: row.stock ?? 0,
          size: "small",
          min: 0,
          precision: 0,
          showButton: false,
          onUpdateValue: (v: number | null) => updateSkuField(idx, "stock", v ?? 0),
        }),
    },
    {
      title: "图片",
      key: "image",
      width: 110,
      render: (row, idx) =>
        h(ImageUpload, {
          modelValue: row.image ?? "",
          size: 70,
          hint: "",
          autoDelete: true,
          "onUpdate:modelValue": (v: string) => updateSkuField(idx, "image", v),
        }),
    },
  ];
});

import { h } from "vue";
import { NInput } from "naive-ui";
</script>

<template>
  <div>
    <!-- 维度定义 -->
    <div class="rounded-lg border border-rose-border bg-white p-3">
      <div class="mb-2 flex items-center justify-between">
        <span class="text-sm font-semibold text-text-primary">规格维度</span>
        <NSpace size="small">
          <NDropdown
            :options="presetOptions"
            placement="bottom-end"
            @select="addPresetDimension"
          >
            <NButton size="small" type="primary" ghost :disabled="!presetOptions.length">
              <template #icon>
                <NIcon :component="AddCircleOutline" />
              </template>
              从预设导入
            </NButton>
          </NDropdown>
          <NButton size="small" @click="addCustomDimension">
            <template #icon>
              <NIcon :component="AddCircleOutline" />
            </template>
            自定义维度
          </NButton>
        </NSpace>
      </div>

      <div v-if="!specOptions.length" class="py-4">
        <NEmpty description="未配置规格 · 直接保存将作为单 SKU 商品" size="small" />
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="(opt, idx) in specOptions"
          :key="idx"
          class="rounded border border-rose-border bg-rose-soft/30 p-3"
        >
          <div class="mb-2 flex items-center gap-3">
            <NInput
              :value="opt.name"
              size="small"
              style="width: 140px"
              placeholder="维度名"
              @update:value="(v: string) => updateDimensionName(idx, v)"
            />
            <span class="text-xs text-text-tertiary">共 {{ opt.values.length }} 个值</span>
            <div class="flex-1" />
            <NButton size="tiny" text type="error" @click="removeDimension(idx)">
              <template #icon>
                <NIcon :component="TrashOutline" />
              </template>
              删除维度
            </NButton>
          </div>
          <NDynamicTags
            :value="opt.values"
            type="info"
            size="small"
            :max="50"
            @update:value="(v: string[]) => updateDimensionValues(idx, v)"
          />
        </div>
      </div>
    </div>

    <!-- 批量按颜色填图 -->
    <div
      v-if="specOptions.length && imageDimensionValues.length"
      class="mt-3 flex items-center gap-3 rounded border border-rose-border bg-white p-3"
    >
      <NIcon :component="ColorPaletteOutline" :size="18" />
      <span class="text-sm text-text-secondary">按"{{ imageDimensionName }}"批量填图：</span>
      <NSelect
        v-model:value="batchFillTarget"
        :options="imageDimensionValues"
        size="small"
        placeholder="选择值"
        style="width: 140px"
      />
      <ImageUpload
        :model-value="batchFillUrl"
        :size="56"
        hint=""
        auto-delete
        @update:model-value="applyBatchImage"
      />
      <span class="text-xs text-text-tertiary">上传图片自动应用到该颜色下所有 SKU</span>
    </div>

    <!-- SKU 矩阵 -->
    <div class="mt-3 rounded-lg border border-rose-border bg-white">
      <div class="border-b border-rose-border px-3 py-2 text-sm font-semibold text-text-primary">
        SKU 矩阵
        <NTag size="small" :bordered="false" type="info" class="ml-2">{{ skus.length }} 条</NTag>
      </div>
      <NDataTable
        :columns="columns"
        :data="skus"
        :row-key="(r: SkuMatrixItem, idx?: number) => r.id ?? `new-${idx}`"
        :bordered="false"
        :max-height="400"
        size="small"
      />
    </div>
  </div>
</template>
