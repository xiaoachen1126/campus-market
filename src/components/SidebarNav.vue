<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { DataAnalysis, Goods, Setting, Star } from '@element-plus/icons-vue'
import { useMarketStore } from '@/stores/market'

const emit = defineEmits(['navigate'])
const route = useRoute()
const marketStore = useMarketStore()

const navItems = [
  { path: '/dashboard', label: '仪表盘', icon: DataAnalysis },
  { path: '/items', label: '闲置广场', icon: Goods },
  { path: '/favorites', label: '我的收藏', icon: Star },
  { path: '/settings', label: '设置', icon: Setting }
]

const activeMenu = computed(() => route.meta.activeMenu || route.path)
</script>

<template>
  <el-menu :default-active="activeMenu" class="side-menu" router @select="emit('navigate')">
    <el-menu-item v-for="item in navItems" :key="item.path" :index="item.path">
      <el-icon><component :is="item.icon" /></el-icon>
      <span>{{ item.label }}</span>
      <span v-if="item.path === '/favorites' && marketStore.favoriteCount" class="side-menu__badge">
        {{ marketStore.favoriteCount }}
      </span>
    </el-menu-item>
  </el-menu>
</template>

<style scoped>
.side-menu {
  width: 100%;
  border-right: none;
  background: transparent;
  --el-menu-bg-color: transparent;
  --el-menu-hover-bg-color: rgba(255, 255, 255, 0.07);
  --el-menu-text-color: rgba(255, 255, 255, 0.7);
  --el-menu-active-color: #ffffff;
}

.side-menu :deep(.el-menu-item) {
  height: 48px;
  margin: 5px 14px;
  padding: 0 16px !important;
  border-radius: 14px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.94rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.side-menu :deep(.el-menu-item:hover) {
  color: #ffffff;
  transform: translateX(2px);
}

.side-menu :deep(.el-menu-item.is-active) {
  color: #ffffff;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--el-color-primary) 88%, #ffffff 12%),
    color-mix(in srgb, var(--el-color-primary) 68%, #0b2a20 32%)
  );
  box-shadow: 0 10px 22px rgba(0, 0, 0, 0.2);
}

.side-menu :deep(.el-menu-item .el-icon) {
  margin-right: 10px;
  font-size: 1.12rem;
}

.side-menu__badge {
  min-width: 22px;
  height: 22px;
  margin-left: auto;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 22px;
  text-align: center;
}
</style>
