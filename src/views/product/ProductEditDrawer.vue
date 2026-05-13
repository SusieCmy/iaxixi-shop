<script setup lang="ts">
// 商品编辑抽屉 —— 三步流程
// 1) 基础信息  2) 规格配置 + SKU 矩阵  3) 保存
// - 新增 / 编辑 共用：传入 productId=null 进入新增；传入 id 自动加载详情回填
// - 保存逻辑：先 upsert 商品（拿到 productId），再 PUT /admin/product/:id/skus 批量替换 SKU 矩阵
import { computed, ref, watch } from "vue";
import {
  NButton,
  NDrawer,
  NDrawerContent,
  NDynamicTags,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSelect,
  NSpace,
  NSpin,
  NStep,
  NSteps,
  NSwitch,
  useMessage,
  type FormInst,
  type FormRules,
  type SelectOption,
} from "naive-ui";
import {
  useCategoriesQuery,
  useProductDetailQuery,
  useProductMutation,
  useReplaceSkusMutation,
  type ProductPayload,
  type SkuMatrixItem,
} from "@/api";
import type { SpecOption } from "@/types";
import ImageUpload from "@/components/ImageUpload.vue";
import ImageListUpload from "@/components/ImageListUpload.vue";
import SkuMatrixEditor from "@/views/product/SkuMatrixEditor.vue";

const props = defineProps<{
  show: boolean;
  productId: string | null;
}>();

const emit = defineEmits<{
  "update:show": [v: boolean];
  saved: [];
}>();

const message = useMessage();

const isEdit = computed(() => !!props.productId);
const title = computed(() => (isEdit.value ? "编辑商品" : "新增商品"));

// ========================= 步骤 =========================
const currentStep = ref(1);

// ========================= 基础信息 model =========================
const formRef = ref<FormInst | null>(null);
const model = ref<ProductPayload>(emptyModel());

// 当前编辑的 SKU 矩阵（与 model.specOptions 联动）
const skuMatrix = ref<SkuMatrixItem[]>([]);

function emptyModel(): ProductPayload {
  return {
    name: "",
    categoryId: "",
    description: "",
    coverImage: "",
    images: [],
    price: 0,
    originalPrice: null,
    stock: 0,
    tags: [],
    specOptions: [],
    status: 1,
  };
}

const rules: FormRules = {
  name: [{ required: true, message: "请输入商品名称", trigger: ["blur", "input"] }],
  categoryId: [{ required: true, message: "请选择分类", trigger: "change" }],
  price: [
    {
      validator: (_r, v) => typeof v === "number" && v >= 0,
      message: "售价不能为负数",
      trigger: ["blur", "change"],
    },
  ],
};

// ========================= 数据加载 =========================
const categoriesQuery = useCategoriesQuery();
const categoryOptions = computed<SelectOption[]>(() =>
  (categoriesQuery.data.value ?? []).map((c) => ({ value: c.id, label: c.name })),
);

const detailQuery = useProductDetailQuery(() => props.productId);

// 抽屉打开/关闭重置；编辑模式回填
watch(
  () => props.show,
  (v) => {
    if (v) {
      currentStep.value = 1;
      if (!props.productId) {
        model.value = emptyModel();
        skuMatrix.value = [];
      }
    } else {
      // 关闭时清空，避免下次打开闪现旧数据
      model.value = emptyModel();
      skuMatrix.value = [];
    }
  },
);

watch(
  () => detailQuery.data.value,
  (d) => {
    if (d && props.show && props.productId) {
      model.value = {
        name: d.name,
        categoryId: d.categoryId,
        description: d.description,
        coverImage: d.coverImage,
        images: d.images,
        price: d.price,
        originalPrice: d.originalPrice,
        stock: d.stock,
        tags: d.tags,
        specOptions: d.specOptions ?? [],
        status: d.status,
      };
      // 用真实 SKU 回填矩阵（含 id，保存时走 update 分支）
      skuMatrix.value = d.skus.map((s) => ({
        id: s.id,
        skuName: s.skuName,
        skuCode: s.skuCode,
        price: s.price,
        stock: s.stock,
        image: s.image,
        attributes: { ...s.attributes },
      }));
    }
  },
  { immediate: true },
);

// ========================= 步骤切换 =========================
function nextStep() {
  if (currentStep.value === 1) {
    formRef.value?.validate((errors) => {
      if (errors) return;
      currentStep.value = 2;
    });
  }
}

function prevStep() {
  if (currentStep.value > 1) currentStep.value--;
}

// ========================= 保存 =========================
const productMutation = useProductMutation();
const skuMutation = useReplaceSkusMutation();
const saving = ref(false);

async function handleSave() {
  if (!formRef.value) return;
  let valid = true;
  await formRef.value.validate((errors) => {
    if (errors) valid = false;
  });
  if (!valid) {
    currentStep.value = 1;
    return;
  }

  // 校验 SKU 矩阵
  if (model.value.specOptions && model.value.specOptions.length > 0) {
    for (const s of skuMatrix.value) {
      if (s.price < 0) {
        message.warning("存在价格为负的 SKU");
        currentStep.value = 2;
        return;
      }
    }
    if (skuMatrix.value.length === 0) {
      message.warning("规格已配置但无 SKU，请检查");
      currentStep.value = 2;
      return;
    }
  }

  saving.value = true;
  try {
    // 1) upsert 商品基础信息
    let productId = props.productId;
    const result = await productMutation.mutateAsync({
      id: productId ?? undefined,
      data: model.value,
    });
    if (!productId && result && typeof result === "object" && "id" in result) {
      productId = (result as { id: string }).id;
    }
    if (!productId) {
      throw new Error("创建商品失败");
    }

    // 2) 批量替换 SKU 矩阵
    //    无规格时也调用，传一个默认 SKU（或空数组）；这里规则：
    //    - 有 specOptions → 用矩阵
    //    - 无 specOptions → 不调用 SKU 接口，由 product.stock 字段管库存
    if (model.value.specOptions && model.value.specOptions.length > 0) {
      await skuMutation.mutateAsync({
        productId,
        skus: skuMatrix.value.map((s) => ({
          id: s.id,
          skuName: s.skuName,
          skuCode: s.skuCode || undefined,
          price: s.price,
          stock: s.stock ?? 0,
          image: s.image || undefined,
          attributes: s.attributes,
        })),
      });
    } else if (isEdit.value) {
      // 编辑场景下：用户清空了规格 → 把所有 SKU 软删
      await skuMutation.mutateAsync({ productId, skus: [] });
    }

    message.success(isEdit.value ? "已保存" : "已创建");
    emit("saved");
    emit("update:show", false);
  } catch (e) {
    console.warn("[ProductEditDrawer] save failed:", e);
  } finally {
    saving.value = false;
  }
}

const loading = computed(
  () => saving.value || (isEdit.value && detailQuery.isLoading.value),
);

const hasSpec = computed(() => (model.value.specOptions?.length ?? 0) > 0);
</script>

<template>
  <NDrawer
    :show="show"
    :width="860"
    placement="right"
    @update:show="(v) => emit('update:show', v)"
  >
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NSpin :show="loading">
        <!-- 步骤导航 -->
        <NSteps :current="currentStep" size="small" class="mb-4">
          <NStep title="基础信息" description="名称、分类、图、描述" />
          <NStep title="规格与 SKU" description="配置规格 / 自动生成矩阵" />
        </NSteps>

        <!-- 步骤 1：基础信息 -->
        <div v-show="currentStep === 1">
          <NForm ref="formRef" :model="model" :rules="rules" label-placement="top">
            <NFormItem label="商品名称" path="name">
              <NInput
                v-model:value="model.name"
                placeholder="例：草莓蕾丝连衣裙"
                maxlength="128"
                show-count
              />
            </NFormItem>

            <NFormItem label="分类" path="categoryId">
              <NSelect
                v-model:value="model.categoryId"
                :options="categoryOptions"
                :loading="categoriesQuery.isLoading.value"
                placeholder="请选择分类"
                filterable
              />
            </NFormItem>

            <div class="flex gap-3">
              <NFormItem label="售价 (¥)" path="price" class="flex-1">
                <NInputNumber
                  v-model:value="model.price"
                  :min="0"
                  :precision="2"
                  placeholder="0.00"
                  class="!w-full"
                />
              </NFormItem>
              <NFormItem label="原价 (¥)" path="originalPrice" class="flex-1">
                <NInputNumber
                  v-model:value="model.originalPrice"
                  :min="0"
                  :precision="2"
                  placeholder="可选"
                  class="!w-full"
                  clearable
                />
              </NFormItem>
            </div>

            <NFormItem label="封面图">
              <ImageUpload v-model="model.coverImage" auto-delete :size="120" />
            </NFormItem>

            <NFormItem label="商品图集">
              <ImageListUpload v-model="model.images" auto-delete :max="9" :size="88" />
            </NFormItem>

            <NFormItem label="商品描述">
              <NInput
                v-model:value="model.description"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
                placeholder="商品卖点、详细介绍..."
              />
            </NFormItem>

            <NFormItem label="标签">
              <NDynamicTags v-model:value="model.tags" :max="10" />
            </NFormItem>

            <div class="flex gap-3">
              <NFormItem label="总库存（无 SKU 时使用）" class="flex-1">
                <NInputNumber
                  v-model:value="model.stock"
                  :min="0"
                  :precision="0"
                  class="!w-full"
                />
              </NFormItem>
              <NFormItem label="上架">
                <NSwitch
                  :value="model.status === 1"
                  @update:value="(v: boolean) => (model.status = v ? 1 : 0)"
                />
              </NFormItem>
            </div>
          </NForm>
        </div>

        <!-- 步骤 2：规格与 SKU -->
        <div v-show="currentStep === 2">
          <SkuMatrixEditor
            v-model:spec-options="model.specOptions as SpecOption[]"
            v-model:skus="skuMatrix"
            :default-price="model.price"
          />

          <p v-if="!hasSpec" class="mt-3 text-xs text-text-tertiary">
            未配置规格时直接保存即可，此时商品按"总库存"一并管理。
          </p>
        </div>
      </NSpin>

      <template #footer>
        <NSpace>
          <NButton @click="emit('update:show', false)">取消</NButton>
          <NButton v-if="currentStep > 1" @click="prevStep">上一步</NButton>
          <NButton v-if="currentStep < 2" type="primary" @click="nextStep">下一步</NButton>
          <NButton
            v-if="currentStep === 2 || !hasSpec"
            type="primary"
            :loading="saving"
            @click="handleSave"
          >
            保存
          </NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>
