<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowRight, StarFilled } from '@element-plus/icons-vue'
import ItemCard from '@/components/ItemCard.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useMarketStore } from '@/stores/market'

const router = useRouter()
const marketStore = useMarketStore()

onMounted(async () => {
  try {
    await marketStore.fetchFavoriteItems()
  } catch {
    // 错误提示由 axios 响应拦截器统一处理。
  }
})

function removeFavorite(item) {
  if (!item) return
  marketStore.toggleFavorite(item.id)
  ElMessage.success('已取消收藏')
}

function goMarket() {
  router.push('/items')
}
</script>

<template>
  <div class="favorites-view">
    <PageHeader
      eyebrow="COLLECTION / 我的收藏"
      title="我的收藏"
      description="把心动的好物先收在这里。收藏会按账号保存在本地，刷新页面后依然保留。"
    >
      <el-button type="primary" plain round :icon="ArrowRight" @click="goMarket">
        去闲置广场逛逛
      </el-button>
    </PageHeader>

    <section
      v-if="!marketStore.favoritesLoading && marketStore.favoriteItems.length"
      class="favorites-content"
    >
      <div class="favorites-meta">
        <span>
          共收藏
          <strong>{{ marketStore.favoriteCount }}</strong>
          件好物
        </span>
        <span>点击卡片查看详情</span>
      </div>

      <transition-group name="card-list" tag="div" class="favorites-grid">
        <ItemCard
          v-for="item in marketStore.favoriteItems"
          :key="item.id"
          :item="item"
          @remove="removeFavorite"
        />
      </transition-group>
    </section>

    <section v-else-if="marketStore.favoritesLoading" class="favorites-grid">
      <div v-for="index in 3" :key="index" class="panel favorite-skeleton">
        <el-skeleton animated>
          <template #template>
            <el-skeleton-item variant="image" class="favorite-skeleton__image" />
            <div class="favorite-skeleton__body">
              <el-skeleton-item variant="text" style="width: 35%" />
              <el-skeleton-item variant="h3" style="width: 82%" />
              <el-skeleton-item variant="text" style="width: 50%" />
            </div>
          </template>
        </el-skeleton>
      </div>
    </section>

    <section v-else class="panel favorites-empty">
      <span class="favorites-empty__icon">
        <el-icon><StarFilled /></el-icon>
      </span>
      <h2>收藏夹还是空的</h2>
      <p>在闲置广场遇见喜欢的好物时，点一下「收藏」，它就会出现在这里。</p>
      <el-button type="primary" round :icon="ArrowRight" @click="goMarket">去发现好物</el-button>
    </section>
  </div>
</template>

<style scoped>
.favorites-view {
  display: flex;
  flex-direction: column;
}

.favorites-content {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.favorites-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 4px;
  color: var(--app-text-muted);
  font-size: 0.74rem;
}

.favorites-meta strong {
  color: var(--el-color-primary);
  font-family: 'DIN Alternate', 'Bahnschrift', sans-serif;
  font-size: 0.95rem;
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.favorite-skeleton {
  overflow: hidden;
}

.favorite-skeleton__image {
  width: 100%;
  height: 176px;
  border-radius: 0;
}

.favorite-skeleton__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
}

.favorites-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 64px 24px 68px;
  text-align: center;
}

.favorites-empty__icon {
  display: grid;
  width: 72px;
  height: 72px;
  place-items: center;
  border-radius: 25px;
  background: var(--brand-soft);
  color: var(--el-color-primary);
  font-size: 1.7rem;
}

.favorites-empty h2 {
  margin: 22px 0 0;
  color: var(--app-text);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.favorites-empty p {
  max-width: 380px;
  margin: 10px 0 22px;
  color: var(--app-text-soft);
  font-size: 0.85rem;
  line-height: 1.8;
}

.card-list-enter-active,
.card-list-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.card-list-enter-from,
.card-list-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}

.card-list-leave-active {
  position: absolute;
}

.card-list-move {
  transition: transform 0.3s ease;
}

@media (max-width: 600px) {
  .favorites-meta {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .favorites-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}
</style>
