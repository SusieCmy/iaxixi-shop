<script setup lang="ts">
import { h } from "vue";
import { NCard, NProgress, NTag, type DataTableColumns } from "naive-ui";
import { NDataTable } from "naive-ui";
import PageHeader from "@/components/PageHeader.vue";
import StatCard from "@/components/StatCard.vue";
import { mockDashboardStats, mockHotProducts, mockTrends, type HotProductItem } from "@/mocks/workbench";
import { formatMoney, formatNumber } from "@/utils/format";

const hotColumns: DataTableColumns<HotProductItem> = [
  {
    title: "排名",
    key: "rank",
    width: 70,
    render: (row) => {
      const colors = ["#f59e0b", "#9ca3af", "#d97706", "#cbd5e1", "#cbd5e1", "#cbd5e1"];
      return h(
        "span",
        {
          class: "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold text-white",
          style: { background: colors[row.rank - 1] ?? "#cbd5e1" },
        },
        row.rank,
      );
    },
  },
  { title: "商品名", key: "name" },
  { title: "销量", key: "sales", render: (row) => formatNumber(row.sales) },
  { title: "销售额", key: "amount", render: (row) => formatMoney(row.amount) },
];
</script>

<template>
  <section class="p-6">
    <PageHeader title="数据看板" description="实时业务核心指标与本月进度，每 5 分钟自动刷新。" />

    <!-- 顶部指标卡 -->
    <div class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      <StatCard
        v-for="stat in mockDashboardStats"
        :key="stat.label"
        :label="stat.label"
        :value="stat.value"
        :delta="stat.delta"
        :hint="stat.hint"
      />
    </div>

    <!-- 本月进度 + 热销榜 -->
    <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <NCard title="本月业绩进度" size="small">
        <div class="space-y-4">
          <div v-for="trend in mockTrends" :key="trend.label">
            <div class="mb-2 flex items-center justify-between text-sm">
              <span class="text-text-primary">{{ trend.label }}</span>
              <span class="text-text-secondary">
                <span class="font-semibold text-text-primary">
                  {{ trend.unit }}{{ formatNumber(trend.current) }}
                </span>
                / {{ trend.unit }}{{ formatNumber(trend.target) }}
              </span>
            </div>
            <NProgress
              type="line"
              :percentage="Math.round((trend.current / trend.target) * 100)"
              :height="8"
            />
          </div>
        </div>
      </NCard>

      <NCard title="本月热销 TOP 6" size="small">
        <NDataTable
          :columns="hotColumns"
          :data="mockHotProducts"
          :bordered="false"
          :single-line="false"
          size="small"
        />
      </NCard>
    </div>

    <!-- 提示 -->
    <NCard class="mt-4" size="small">
      <div class="flex items-center gap-2 text-sm text-text-secondary">
        <NTag size="small" type="info" round>提示</NTag>
        所有数据为 mock 演示数据，接入后端后将自动替换为真实指标。
      </div>
    </NCard>
  </section>
</template>
