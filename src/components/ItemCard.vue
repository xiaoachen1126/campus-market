<script setup>
import { computed } from 'vue'
import { StarFilled } from '@element-plus/icons-vue'
import { getCategoryMeta } from '@/constants/market'
import { formatCurrency } from '@/utils/format'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

defineEmits(['remove'])

const category = computed(() => getCategoryMeta(props.item.category))
const statusLabel = computed(() => (props.item.status === 'sold' ? '已售出' : '在售'))
</script>

<template>
  <article class="item-card panel">
    <div class="item-card__media">
      <router-link :to="`/items/${item.id}`" class="item-card__cover">
        <img :src="item.cover" :alt="item.title" />
      </router-link>
      <el-tag
        class="item-card__status"
        :type="item.status === 'sold' ? 'info' : 'success'"
        effect="dark"
        round
        size="small"
      >
        {{ statusLabel }}
      </el-tag>
      <button
        class="item-card__remove"
        type="button"
        aria-label="取消收藏"
        title="取消收藏"
        @click="$emit('remove', item)"
      >
        <el-icon><StarFilled /></el-icon>
      </button>
    </div>

    <div class="item-card__body">
      <div class="item-card__meta">
        <span class="category-dot" :style="{ background: category.color }"></span>
        {{ category.label }}
        <span class="item-card__sep">·</span>
        {{ item.condition }}
      </div>

      <router-link :to="`/items/${item.id}`" class="item-card__title">
        <h3>{{ item.title }}</h3>
      </router-link>

      <div class="item-card__price-row">
        <span class="item-card__price">{{ formatCurrency(item.price) }}</span>
        <span class="item-card__original">{{ formatCurrency(item.originalPrice) }}</span>
      </div>

      <div class="item-card__footer">
        <span class="item-card__seller">
          <img :src="item.sellerAvatar" alt="" />
          {{ item.seller }}
        </span>
        <router-link :to="`/items/${item.id}`" class="item-card__link">
          查看详情
          <span aria-hidden="true">→</span>
        </router-link>
      </div>
    </div>
  </article>
</template>

<style scoped>
.item-card {
  overflow: hidden;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;
}

.item-card:hover {
  transform: translateY(-5px);
  border-color: color-mix(in srgb, var(--el-color-primary) 24%, var(--app-border));
  box-shadow: var(--app-shadow-lg);
}

.item-card__media {
  position: relative;
  aspect-ratio: 16 / 11;
  overflow: hidden;
  background: var(--app-surface-soft);
}

.item-card__cover {
  display: block;
  width: 100%;
  height: 100%;
}

.item-card__cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.item-card:hover .item-card__cover img {
  transform: scale(1.045);
}

.item-card__status {
  position: absolute;
  top: 12px;
  left: 12px;
  border: none;
}

.item-card__remove {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  width: 34px;
  height: 34px;
  padding: 0;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.86);
  color: #df99a8;
  cursor: pointer;
  font-size: 0.95rem;
  backdrop-filter: blur(8px);
  transition:
    transform 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease;
}

.item-card__remove:hover {
  transform: scale(1.08);
  background: #ffffff;
  color: #c04b72;
}

.item-card__body {
  padding: 17px 18px 16px;
}

.item-card__meta {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--app-text-soft);
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.category-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.item-card__sep {
  opacity: 0.45;
}

.item-card__title {
  display: block;
  margin-top: 9px;
  color: var(--app-text);
  text-decoration: none;
}

.item-card__title h3 {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.45;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.item-card__title:hover h3 {
  color: var(--el-color-primary);
}

.item-card__price-row {
  display: flex;
  align-items: baseline;
  gap: 9px;
  margin-top: 11px;
}

.item-card__price {
  color: var(--el-color-primary);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: 1.4rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.item-card__original {
  color: var(--app-text-muted);
  font-size: 0.75rem;
  text-decoration: line-through;
}

.item-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  padding-top: 13px;
  border-top: 1px dashed var(--app-border);
}

.item-card__seller {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  color: var(--app-text-soft);
  font-size: 0.74rem;
  white-space: nowrap;
}

.item-card__seller img {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
}

.item-card__link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--el-color-primary);
  font-size: 0.76rem;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
}

.item-card__link:hover {
  text-decoration: underline;
}
</style>
