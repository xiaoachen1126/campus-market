<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { ArrowRight, Box, Clock, Goods, Money, PieChart, Plus, Star } from '@element-plus/icons-vue'
import StatCard from '@/components/StatCard.vue'
import { CATEGORY_META } from '@/constants/market'
import { useMarketStore } from '@/stores/market'
import { useSettingsStore } from '@/stores/settings'
import { useUserStore } from '@/stores/user'
import { formatCurrency, formatMoney, formatMonthDay, getGreeting } from '@/utils/format'
import { assetUrl } from '@/utils/asset'

const router = useRouter()
const marketStore = useMarketStore()
const settingsStore = useSettingsStore()
const userStore = useUserStore()

const chartRef = ref(null)
let chart = null

const greeting = computed(() => getGreeting())
const dashboard = computed(() => marketStore.dashboard)
const recentItems = computed(() => dashboard.value.recent || [])
const featuredItem = computed(() => recentItems.value[0] || null)

const statCards = computed(() => [
  {
    label: '闲置总数',
    value: dashboard.value.total,
    suffix: '件',
    hint: '校园里正在流转的好物',
    icon: Box,
    tone: 'green'
  },
  {
    label: '在售中',
    value: dashboard.value.onSale,
    suffix: '件',
    hint: `已售出 ${dashboard.value.sold} 件`,
    icon: Goods,
    tone: 'blue'
  },
  {
    label: '累计估值',
    value: formatMoney(dashboard.value.totalValue),
    prefix: '¥',
    hint: '按当前标价估算',
    icon: Money,
    tone: 'amber'
  },
  {
    label: '我的收藏',
    value: marketStore.favoriteCount,
    suffix: '件',
    hint: '刷新页面后依然会保留',
    icon: Star,
    tone: 'rose'
  }
])

const chartOption = computed(() => {
  const isDark = settingsStore.isDark
  const textColor = isDark ? '#b9c8c2' : '#5d6d66'
  const titleColor = isDark ? '#edf4f0' : '#20312b'
  const surfaceColor = isDark ? '#17201e' : '#ffffff'
  const tooltipBackground = isDark ? '#1c2824' : '#ffffff'
  const tooltipBorder = isDark ? 'rgba(163, 194, 179, 0.2)' : 'rgba(27, 63, 49, 0.12)'

  const data = (dashboard.value.categoryStats || []).map((item) => ({
    name: item.name,
    value: item.value,
    itemStyle: {
      color: CATEGORY_META[item.name]?.color || settingsStore.primaryColor
    }
  }))

  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: tooltipBackground,
      borderColor: tooltipBorder,
      textStyle: { color: titleColor, fontSize: 13 },
      formatter: '{b}<br/>数量：{c} 件（{d}%）'
    },
    legend: {
      bottom: 0,
      left: 'center',
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 16,
      textStyle: { color: textColor, fontSize: 12 }
    },
    series: [
      {
        name: '闲置分类',
        type: 'pie',
        radius: ['55%', '78%'],
        center: ['50%', '42%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: surfaceColor,
          borderWidth: 4,
          borderRadius: 8
        },
        label: { show: false },
        emphasis: {
          scale: true,
          scaleSize: 4,
          label: {
            show: true,
            color: titleColor,
            fontSize: 15,
            fontWeight: 700,
            formatter: '{b}\n{c} 件'
          }
        },
        labelLine: { show: false },
        data
      }
    ],
    graphic: [
      {
        type: 'text',
        left: 'center',
        top: '32%',
        style: {
          text: String(dashboard.value.total),
          fill: titleColor,
          fontSize: 32,
          fontWeight: 700,
          fontFamily: 'Bahnschrift, Microsoft YaHei, sans-serif',
          textAlign: 'center'
        }
      },
      {
        type: 'text',
        left: 'center',
        top: '46%',
        style: {
          text: '件闲置',
          fill: textColor,
          fontSize: 12,
          fontFamily: 'Microsoft YaHei, sans-serif',
          textAlign: 'center'
        }
      }
    ]
  }
})

function renderChart() {
  if (!chart) return
  chart.setOption(chartOption.value, true)
}

function resizeChart() {
  chart?.resize()
}

function goCreate() {
  router.push({ path: '/items', query: { create: '1' } })
}

onMounted(async () => {
  window.addEventListener('resize', resizeChart)
  await marketStore.fetchDashboard().catch(() => {})
  await nextTick()
  if (chartRef.value) {
    chart = echarts.init(chartRef.value)
    renderChart()
  }
})

watch(
  () => [settingsStore.theme, settingsStore.primaryColor],
  () => renderChart()
)

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart)
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div class="dashboard-view">
    <section class="hero-card">
      <div class="hero-card__pattern" aria-hidden="true"></div>

      <div class="hero-card__copy">
        <p class="hero-card__eyebrow">GOOD THINGS GO AROUND</p>
        <h1>
          {{ greeting }}，{{ userStore.displayName }}
          <span class="hero-card__leaf" aria-hidden="true">。</span>
        </h1>
        <p class="hero-card__lead">
          今天也让一件闲置，遇见刚好需要它的人。整理书桌、衣柜或宿舍角落，或许就能为它找到下一站。
        </p>
        <div class="hero-card__actions">
          <el-button type="primary" round :icon="Plus" @click="goCreate">发布闲置</el-button>
          <el-button class="hero-card__ghost" round @click="router.push('/items')">
            逛闲置广场
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <div class="hero-card__art" aria-hidden="true">
        <div class="hero-card__ring"></div>
        <div class="featured-card">
          <div class="featured-card__head">
            <span>最新上架</span>
            <i></i>
          </div>
          <img
            :src="featuredItem?.cover || assetUrl('/covers/books.svg')"
            :alt="featuredItem?.title || '闲置好物'"
          />
          <div class="featured-card__meta">
            <strong>{{ featuredItem?.title || '等待你的第一件闲置' }}</strong>
            <span>{{ featuredItem ? formatCurrency(featuredItem.price) : '校园循环' }}</span>
          </div>
        </div>
      </div>
    </section>

    <section v-loading="marketStore.dashboardLoading" class="stat-grid">
      <StatCard
        v-for="card in statCards"
        :key="card.label"
        :label="card.label"
        :value="card.value"
        :prefix="card.prefix"
        :suffix="card.suffix"
        :hint="card.hint"
        :icon="card.icon"
        :tone="card.tone"
      />
    </section>

    <section class="dashboard-grid">
      <article class="panel dashboard-panel chart-card">
        <header class="panel-heading">
          <div class="panel-heading__icon">
            <el-icon><PieChart /></el-icon>
          </div>
          <div>
            <h2>闲置分类分布</h2>
            <p>看看校园里都在流转哪些好物</p>
          </div>
        </header>
        <div
          ref="chartRef"
          class="chart-container"
          role="img"
          aria-label="闲置物品分类分布环形图"
        ></div>
      </article>

      <article class="panel dashboard-panel recent-card">
        <header class="panel-heading">
          <div class="panel-heading__icon">
            <el-icon><Clock /></el-icon>
          </div>
          <div>
            <h2>最近发布</h2>
            <p>刚刚加入闲置广场的新朋友</p>
          </div>
          <el-button link type="primary" class="panel-heading__more" @click="router.push('/items')">
            查看全部
            <el-icon><ArrowRight /></el-icon>
          </el-button>
        </header>

        <div v-if="recentItems.length" class="recent-list">
          <router-link
            v-for="item in recentItems"
            :key="item.id"
            :to="`/items/${item.id}`"
            class="recent-item"
          >
            <img :src="item.cover" :alt="item.title" class="recent-item__cover" />
            <div class="recent-item__main">
              <strong>{{ item.title }}</strong>
              <span>{{ item.category }} · {{ formatMonthDay(item.createdAt) }} 发布</span>
            </div>
            <span class="recent-item__price">{{ formatCurrency(item.price) }}</span>
          </router-link>
        </div>
        <el-empty v-else description="还没有闲置物品，发布第一件吧" :image-size="92">
          <el-button type="primary" round :icon="Plus" @click="goCreate">发布闲置</el-button>
        </el-empty>
      </article>
    </section>
  </div>
</template>

<style scoped>
.dashboard-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.hero-card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 34px;
  min-height: 252px;
  padding: 36px 40px;
  overflow: hidden;
  border-radius: 28px;
  color: #ffffff;
  background:
    radial-gradient(circle at 82% 14%, rgba(231, 184, 110, 0.27), transparent 24%),
    radial-gradient(circle at 96% 86%, rgba(112, 180, 142, 0.24), transparent 28%),
    linear-gradient(122deg, #123a2e 0%, #1b4e3c 55%, #25644c 100%);
  box-shadow: 0 24px 55px rgba(16, 56, 43, 0.2);
}

.hero-card__pattern {
  position: absolute;
  inset: 0;
  opacity: 0.2;
  background-image: radial-gradient(rgba(255, 255, 255, 0.6) 1px, transparent 1.2px);
  background-size: 24px 24px;
  mask-image: linear-gradient(125deg, rgba(0, 0, 0, 0.9), transparent 50%);
  pointer-events: none;
}

.hero-card__copy {
  position: relative;
  z-index: 2;
  max-width: 620px;
}

.hero-card__eyebrow {
  margin: 0 0 13px;
  color: #e7c280;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.24em;
}

.hero-card h1 {
  margin: 0;
  font-size: clamp(1.9rem, 3.2vw, 2.65rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.22;
}

.hero-card__leaf {
  color: #f1d196;
}

.hero-card__lead {
  max-width: 530px;
  margin: 14px 0 0;
  color: rgba(255, 255, 255, 0.68);
  font-size: 0.88rem;
  line-height: 1.85;
}

.hero-card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-top: 24px;
}

.hero-card__actions .el-button {
  height: 40px;
  padding-inline: 20px;
}

.hero-card__ghost {
  --el-button-bg-color: rgba(255, 255, 255, 0.08);
  --el-button-border-color: rgba(255, 255, 255, 0.24);
  --el-button-text-color: #ffffff;
  --el-button-hover-bg-color: rgba(255, 255, 255, 0.16);
  --el-button-hover-border-color: rgba(255, 255, 255, 0.38);
  --el-button-hover-text-color: #ffffff;
  --el-button-active-bg-color: rgba(255, 255, 255, 0.2);
  --el-button-active-border-color: rgba(255, 255, 255, 0.45);
  --el-button-active-text-color: #ffffff;
  backdrop-filter: blur(8px);
}

.hero-card__art {
  position: relative;
  z-index: 1;
  display: flex;
  width: 268px;
  flex: 0 0 268px;
  align-items: center;
  justify-content: center;
  padding: 10px 0;
}

.hero-card__ring {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 252px;
  height: 252px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.hero-card__ring::before {
  position: absolute;
  inset: 18px;
  border: 1px dashed rgba(255, 255, 255, 0.13);
  border-radius: 50%;
  content: '';
}

.featured-card {
  position: relative;
  width: 215px;
  padding: 11px 11px 12px;
  border-radius: 20px;
  background: #f9f3e6;
  color: #263a32;
  box-shadow: 0 22px 44px rgba(4, 24, 17, 0.32);
  transform: rotate(4deg);
}

.featured-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1px 3px 9px;
  color: #697970;
  font-size: 0.63rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.featured-card__head i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #e0a34c;
  box-shadow: 0 0 0 4px rgba(224, 163, 76, 0.16);
}

.featured-card img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 11;
  border-radius: 13px;
  object-fit: cover;
}

.featured-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 4px 1px;
}

.featured-card__meta strong {
  overflow: hidden;
  font-size: 0.75rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.featured-card__meta span {
  flex: 0 0 auto;
  color: #1f7255;
  font-family: 'DIN Alternate', 'Bahnschrift', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  min-height: 162px;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 20px;
}

.dashboard-panel {
  padding: 24px 26px 20px;
}

.panel-heading {
  display: flex;
  align-items: center;
  gap: 12px;
}

.panel-heading__icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border-radius: 12px;
  background: var(--brand-soft);
  color: var(--el-color-primary);
  font-size: 1.05rem;
}

.panel-heading h2 {
  margin: 0;
  color: var(--app-text);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.panel-heading p {
  margin: 4px 0 0;
  color: var(--app-text-muted);
  font-size: 0.7rem;
}

.panel-heading__more {
  margin-left: auto;
  gap: 4px;
  font-size: 0.75rem;
}

.chart-container {
  width: 100%;
  height: 300px;
  margin-top: 8px;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 17px;
}

.recent-item {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 9px 8px;
  border-radius: 14px;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.recent-item:hover {
  background: var(--app-surface-soft);
}

.recent-item__cover {
  width: 62px;
  height: 48px;
  flex: 0 0 62px;
  border-radius: 11px;
  object-fit: cover;
}

.recent-item__main {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 5px;
}

.recent-item__main strong {
  overflow: hidden;
  color: var(--app-text);
  font-size: 0.82rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-item__main span {
  color: var(--app-text-muted);
  font-size: 0.66rem;
}

.recent-item__price {
  flex: 0 0 auto;
  color: var(--el-color-primary);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: 0.92rem;
  font-weight: 700;
}

@media (max-width: 1240px) {
  .hero-card__art {
    width: 228px;
    flex-basis: 228px;
  }

  .featured-card {
    width: 190px;
  }
}

@media (max-width: 1120px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hero-card__art {
    display: none;
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .dashboard-view {
    gap: 18px;
  }

  .hero-card {
    min-height: 0;
    padding: 28px 24px;
    border-radius: 22px;
  }

  .hero-card__lead {
    font-size: 0.84rem;
  }

  .stat-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .dashboard-panel {
    padding: 20px 17px 16px;
    border-radius: 18px;
  }

  .chart-container {
    height: 270px;
  }
}
</style>
