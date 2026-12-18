<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, InfoFilled, Star, StarFilled } from '@element-plus/icons-vue'
import { getCategoryMeta } from '@/constants/market'
import { useMarketStore } from '@/stores/market'
import { formatCurrency, formatDate } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const marketStore = useMarketStore()

const loading = ref(true)
const item = ref(null)
const loadError = ref('')

const category = computed(() =>
  item.value ? getCategoryMeta(item.value.category) : { color: '#8d8fa0', label: '' }
)
const isFavorite = computed(() => (item.value ? marketStore.isFavorite(item.value.id) : false))
const savedAmount = computed(() => {
  if (!item.value) return 0
  return Math.max(0, Number(item.value.originalPrice || 0) - Number(item.value.price || 0))
})

async function loadItem() {
  loading.value = true
  loadError.value = ''
  item.value = null

  const id = String(route.params.id || '')
  if (!/^\d+$/.test(id)) {
    loading.value = false
    loadError.value = '物品不存在或已被删除'
    return
  }

  try {
    item.value = await marketStore.fetchItemDetail(id)
  } catch (error) {
    loadError.value = error.message || '物品不存在或已被删除'
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.push('/items')
}

function toggleFavorite() {
  if (!item.value) return
  const added = marketStore.toggleFavorite(item.value.id)
  ElMessage.success(added ? '已收藏，可在「我的收藏」查看' : '已取消收藏')
}

watch(() => route.params.id, loadItem)
onMounted(loadItem)
</script>

<template>
  <div class="item-detail-view">
    <div class="detail-topbar">
      <el-button round :icon="ArrowLeft" @click="goBack">返回列表</el-button>
      <span v-if="item" class="detail-topbar__id">物品编号 #{{ item.id }}</span>
    </div>

    <template v-if="loading">
      <div class="detail-loading">
        <div class="panel detail-loading__cover">
          <el-skeleton animated>
            <template #template>
              <el-skeleton-item variant="image" class="detail-loading__image" />
            </template>
          </el-skeleton>
        </div>
        <div class="panel detail-loading__info">
          <el-skeleton :rows="9" animated />
        </div>
      </div>
    </template>

    <section v-else-if="loadError || !item" class="panel detail-error">
      <el-result
        icon="warning"
        title="没有找到这件闲置"
        :sub-title="loadError || '物品不存在或已被删除，去闲置广场看看其他好物吧。'"
      >
        <template #extra>
          <el-button type="primary" round :icon="ArrowLeft" @click="goBack">返回列表</el-button>
        </template>
      </el-result>
    </section>

    <template v-else>
      <article class="panel detail-card">
        <div class="detail-cover">
          <img :src="item.cover" :alt="item.title" />
          <div class="detail-cover__badge">
            <span class="category-dot" :style="{ background: category.color }"></span>
            {{ category.label }}
          </div>
        </div>

        <div class="detail-info">
          <div class="detail-tags">
            <el-tag :type="item.status === 'on_sale' ? 'success' : 'info'" effect="light" round>
              {{ item.status === 'on_sale' ? '在售' : '已售出' }}
            </el-tag>
            <span class="detail-tags__condition">{{ item.condition }}</span>
          </div>

          <h1>{{ item.title }}</h1>

          <div class="detail-price">
            <strong>{{ formatCurrency(item.price) }}</strong>
            <span class="detail-price__original">
              原价 {{ formatCurrency(item.originalPrice) }}
            </span>
            <span v-if="savedAmount > 0" class="detail-price__saved">
              比原价省 {{ formatCurrency(savedAmount) }}
            </span>
          </div>

          <p class="detail-description">{{ item.description }}</p>

          <dl class="detail-facts">
            <div>
              <dt>物品成色</dt>
              <dd>{{ item.condition }}</dd>
            </div>
            <div>
              <dt>入手日期</dt>
              <dd>{{ formatDate(item.purchasedAt) }}</dd>
            </div>
            <div>
              <dt>发布时间</dt>
              <dd>{{ formatDate(item.createdAt, true) }}</dd>
            </div>
            <div>
              <dt>浏览次数</dt>
              <dd>{{ item.views }} 次</dd>
            </div>
          </dl>

          <div class="seller-card">
            <img :src="item.sellerAvatar" :alt="item.seller" />
            <div class="seller-card__text">
              <span>发布人</span>
              <strong>{{ item.seller }}</strong>
            </div>
            <span class="seller-card__tag">校内交易</span>
          </div>

          <div class="detail-actions">
            <el-button
              type="primary"
              size="large"
              round
              :icon="isFavorite ? StarFilled : Star"
              @click="toggleFavorite"
            >
              {{ isFavorite ? '已收藏 · 点击取消' : '收藏这件好物' }}
            </el-button>
            <el-button size="large" round @click="goBack">返回列表</el-button>
          </div>

          <p class="detail-note">
            <el-icon><InfoFilled /></el-icon>
            <span>建议在校内公共区域当面交易，检查物品状态后再付款。</span>
          </p>
        </div>
      </article>

      <section class="detail-tips panel">
        <div class="detail-tips__item">
          <span>01</span>
          <div>
            <strong>先沟通，再见面</strong>
            <p>和发布人确认物品细节、交易时间与地点，减少不必要的往返。</p>
          </div>
        </div>
        <div class="detail-tips__item">
          <span>02</span>
          <div>
            <strong>当面验货更安心</strong>
            <p>教材看内页、数码试功能、衣物查成色，确认无误再完成交易。</p>
          </div>
        </div>
        <div class="detail-tips__item">
          <span>03</span>
          <div>
            <strong>让闲置继续循环</strong>
            <p>用不上的好物，也许正好是另一位同学的需要。别让它一直在角落落灰。</p>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.item-detail-view {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.detail-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.detail-topbar__id {
  color: var(--app-text-muted);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
}

.detail-loading {
  display: grid;
  grid-template-columns: minmax(0, 1.04fr) minmax(0, 1fr);
  gap: 20px;
}

.detail-loading__cover,
.detail-loading__info {
  min-height: 420px;
  overflow: hidden;
  padding: 26px;
}

.detail-loading__image {
  width: 100%;
  height: 390px;
  border-radius: 16px;
}

.detail-card {
  display: grid;
  grid-template-columns: minmax(0, 1.04fr) minmax(0, 1fr);
  overflow: hidden;
}

.detail-cover {
  position: relative;
  min-height: 520px;
  background: var(--app-surface-soft);
}

.detail-cover img {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 520px;
  object-fit: cover;
}

.detail-cover__badge {
  position: absolute;
  bottom: 20px;
  left: 20px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.84);
  color: #2d4038;
  font-size: 0.73rem;
  font-weight: 700;
  backdrop-filter: blur(10px);
}

.detail-info {
  display: flex;
  flex-direction: column;
  padding: 34px 36px 30px;
}

.detail-tags {
  display: flex;
  align-items: center;
  gap: 9px;
}

.detail-tags__condition {
  color: var(--app-text-soft);
  font-size: 0.75rem;
}

.detail-info h1 {
  margin: 15px 0 0;
  color: var(--app-text);
  font-size: clamp(1.5rem, 2.8vw, 2rem);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.3;
}

.detail-price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px 14px;
  margin-top: 18px;
}

.detail-price strong {
  color: var(--el-color-primary);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: 2.1rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
}

.detail-price__original {
  color: var(--app-text-muted);
  font-size: 0.78rem;
  text-decoration: line-through;
}

.detail-price__saved {
  padding: 3px 8px;
  border-radius: 7px;
  background: var(--brand-soft);
  color: var(--el-color-primary);
  font-size: 0.68rem;
  font-weight: 700;
}

.detail-description {
  margin: 19px 0 0;
  color: var(--app-text-soft);
  font-size: 0.9rem;
  line-height: 1.9;
}

.detail-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  margin: 24px 0 0;
  padding: 5px 0;
  border-top: 1px solid var(--app-border);
  border-bottom: 1px solid var(--app-border);
}

.detail-facts div {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0;
}

.detail-facts div:nth-child(odd) {
  border-right: 1px solid var(--app-border);
}

.detail-facts div:nth-child(even) {
  padding-left: 20px;
}

.detail-facts dt {
  color: var(--app-text-muted);
  font-size: 0.68rem;
}

.detail-facts dd {
  margin: 0;
  color: var(--app-text);
  font-size: 0.82rem;
  font-weight: 600;
}

.seller-card {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-top: 21px;
  padding: 11px 13px;
  border-radius: 14px;
  background: var(--app-surface-soft);
}

.seller-card img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.seller-card__text {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.seller-card__text span {
  color: var(--app-text-muted);
  font-size: 0.63rem;
}

.seller-card__text strong {
  color: var(--app-text);
  font-size: 0.82rem;
  font-weight: 700;
}

.seller-card__tag {
  padding: 5px 9px;
  border-radius: 8px;
  background: var(--brand-soft);
  color: var(--el-color-primary);
  font-size: 0.65rem;
  font-weight: 700;
  white-space: nowrap;
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 24px;
}

.detail-actions .el-button {
  flex: 1 1 150px;
}

.detail-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin: 16px 0 0;
  color: var(--app-text-muted);
  font-size: 0.68rem;
  line-height: 1.6;
}

.detail-note .el-icon {
  flex: 0 0 auto;
  margin-top: 2px;
  color: var(--el-color-primary);
}

.detail-error {
  padding: 46px 20px;
}

.detail-tips {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0;
  padding: 23px 26px;
}

.detail-tips__item {
  display: flex;
  gap: 12px;
  padding: 3px 22px;
  border-right: 1px solid var(--app-border);
}

.detail-tips__item:first-child {
  padding-left: 0;
}

.detail-tips__item:last-child {
  padding-right: 0;
  border-right: none;
}

.detail-tips__item > span {
  color: var(--el-color-primary);
  font-family: 'DIN Alternate', 'Bahnschrift', sans-serif;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.2;
}

.detail-tips__item strong {
  color: var(--app-text);
  font-size: 0.8rem;
}

.detail-tips__item p {
  margin: 6px 0 0;
  color: var(--app-text-soft);
  font-size: 0.7rem;
  line-height: 1.65;
}

@media (max-width: 960px) {
  .detail-card {
    grid-template-columns: 1fr;
  }

  .detail-cover,
  .detail-cover img {
    min-height: 0;
  }

  .detail-cover img {
    aspect-ratio: 16 / 10;
  }

  .detail-loading {
    grid-template-columns: 1fr;
  }

  .detail-loading__cover {
    min-height: 0;
  }

  .detail-loading__image {
    height: 280px;
  }

  .detail-loading__info {
    min-height: 340px;
  }
}

@media (max-width: 760px) {
  .detail-info {
    padding: 24px 20px 22px;
  }

  .detail-tips {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 20px;
  }

  .detail-tips__item {
    padding: 0 0 16px;
    border-right: none;
    border-bottom: 1px solid var(--app-border);
  }

  .detail-tips__item:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }

  .detail-facts div:nth-child(even) {
    padding-left: 14px;
  }

  .detail-actions .el-button {
    flex-basis: 100%;
  }
}
</style>
