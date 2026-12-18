<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Back, House } from '@element-plus/icons-vue'
import BrandLogo from '@/components/BrandLogo.vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const homeTarget = computed(() => (userStore.isLoggedIn ? '/dashboard' : '/login'))
const homeLabel = computed(() => (userStore.isLoggedIn ? '返回仪表盘' : '返回登录页'))

function goHome() {
  router.replace(homeTarget.value)
}

function goBack() {
  if (window.history.state?.back) {
    router.back()
  } else {
    goHome()
  }
}
</script>

<template>
  <div class="not-found">
    <div class="not-found__deco not-found__deco--one" aria-hidden="true"></div>
    <div class="not-found__deco not-found__deco--two" aria-hidden="true"></div>

    <main class="panel not-found__card">
      <BrandLogo />
      <p class="not-found__code" aria-hidden="true">
        4
        <span>0</span>
        4
      </p>
      <h1>这条路暂时没有通向任何地方</h1>
      <p class="not-found__desc">
        页面可能已被移动、删除，或者链接写错了。不如回到小尘二手，继续逛逛校园里的闲置好物。
      </p>
      <div class="not-found__actions">
        <el-button type="primary" round :icon="House" @click="goHome">{{ homeLabel }}</el-button>
        <el-button round :icon="Back" @click="goBack">返回上一页</el-button>
      </div>
    </main>

    <p class="not-found__foot">小尘二手 · PAGE NOT FOUND</p>
  </div>
</template>

<style scoped>
.not-found {
  position: relative;
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 32px 20px;
  background:
    radial-gradient(circle at 15% 12%, rgba(224, 163, 76, 0.1), transparent 25%), var(--app-bg);
}

.not-found__deco {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.not-found__deco--one {
  top: -180px;
  right: -120px;
  width: 460px;
  height: 460px;
  border: 1px solid color-mix(in srgb, var(--el-color-primary) 16%, transparent);
  background: color-mix(in srgb, var(--el-color-primary) 5%, transparent);
}

.not-found__deco--two {
  bottom: -220px;
  left: -130px;
  width: 520px;
  height: 520px;
  border: 1px dashed color-mix(in srgb, var(--el-color-primary) 14%, transparent);
}

.not-found__card {
  position: relative;
  z-index: 1;
  display: flex;
  width: min(100%, 610px);
  flex-direction: column;
  align-items: center;
  padding: 44px 40px 42px;
  text-align: center;
}

.not-found__code {
  margin: 32px 0 5px;
  color: var(--app-text);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: clamp(5.5rem, 16vw, 9rem);
  font-weight: 700;
  letter-spacing: -0.06em;
  line-height: 0.95;
}

.not-found__code span {
  display: inline-block;
  color: var(--el-color-primary);
  transform: translateY(-9px) rotate(8deg);
}

.not-found__card h1 {
  margin: 10px 0 0;
  color: var(--app-text);
  font-size: clamp(1.25rem, 2.8vw, 1.65rem);
  font-weight: 800;
  letter-spacing: -0.025em;
}

.not-found__desc {
  max-width: 420px;
  margin: 12px 0 26px;
  color: var(--app-text-soft);
  font-size: 0.85rem;
  line-height: 1.85;
}

.not-found__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
}

.not-found__foot {
  position: relative;
  z-index: 1;
  margin: 24px 0 0;
  color: var(--app-text-muted);
  font-size: 0.63rem;
  letter-spacing: 0.14em;
}

@media (max-width: 520px) {
  .not-found__card {
    padding: 34px 22px 32px;
    border-radius: 20px;
  }
}
</style>
