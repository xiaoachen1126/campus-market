<script setup>
import { watch } from 'vue'
import { useMarketStore } from '@/stores/market'
import { useSettingsStore } from '@/stores/settings'
import { useUserStore } from '@/stores/user'

const settingsStore = useSettingsStore()
const userStore = useUserStore()
const marketStore = useMarketStore()

// 确保刷新页面后主题立即生效。
settingsStore.applyTheme()

// 收藏数据按用户分别保存；登录、切换账号、退出时自动切换收藏上下文。
watch(
  () => userStore.profile?.id ?? null,
  (userId) => marketStore.loadFavoritesForUser(userId),
  { immediate: true }
)
</script>

<template>
  <router-view v-slot="{ Component, route }">
    <transition name="app-fade" mode="out-in">
      <component :is="Component" :key="route.matched[0]?.path || route.path" />
    </transition>
  </router-view>
</template>
