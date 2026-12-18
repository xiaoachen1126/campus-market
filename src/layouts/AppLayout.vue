<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown, Brush, Close, Moon, Sunny, SwitchButton, User } from '@element-plus/icons-vue'
import BrandLogo from '@/components/BrandLogo.vue'
import SidebarNav from '@/components/SidebarNav.vue'
import { useSettingsStore } from '@/stores/settings'
import { useUserStore } from '@/stores/user'
import { getInitial } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const settingsStore = useSettingsStore()

const mobileNavOpen = ref(false)

const pageTitle = computed(() => route.meta.title || '小尘二手')
const userInitial = computed(() => getInitial(userStore.profile?.nickname))
const roleLabel = computed(() => (userStore.isAdmin ? '管理员' : '校园用户'))
const todayText = computed(() => {
  const now = new Date()
  const date = new Intl.DateTimeFormat('zh-CN', {
    month: 'long',
    day: 'numeric'
  }).format(now)
  const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'short' }).format(now)
  return `${date} · ${weekday}`
})

function closeMobileNav() {
  mobileNavOpen.value = false
}

async function handleLogout() {
  try {
    await ElMessageBox.confirm('退出后需要重新登录才能访问闲置广场，确定继续吗？', '退出登录', {
      confirmButtonText: '退出登录',
      cancelButtonText: '再想想',
      type: 'warning',
      confirmButtonClass: 'el-button--danger'
    })
  } catch {
    return
  }

  userStore.logout()
  ElMessage.success('已退出登录')
  router.replace({ name: 'Login' })
}

function handleUserCommand(command) {
  if (command === 'profile') router.push('/settings/profile')
  if (command === 'appearance') router.push('/settings/appearance')
  if (command === 'logout') handleLogout()
}

function handleKeydown(event) {
  if (event.key === 'Escape') closeMobileNav()
}

watch(
  () => route.fullPath,
  () => closeMobileNav()
)

watch(mobileNavOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="app-shell">
    <aside class="app-sidebar">
      <router-link to="/dashboard" class="app-sidebar__brand" aria-label="返回仪表盘">
        <BrandLogo />
      </router-link>

      <p class="app-sidebar__label">工作台</p>
      <SidebarNav />

      <div class="app-sidebar__spacer"></div>

      <div class="app-sidebar__note">
        <span class="app-sidebar__note-icon">
          <el-icon><Sunny /></el-icon>
        </span>
        <div>
          <strong>让闲置继续生长</strong>
          <p>每一次转手，都是好物的第二次出发。</p>
        </div>
      </div>

      <p class="app-sidebar__version">Vue 3 课程设计 · 2026</p>
    </aside>

    <div
      v-if="mobileNavOpen"
      class="mobile-nav-backdrop"
      role="presentation"
      @click.self="closeMobileNav"
    >
      <aside class="mobile-nav" aria-label="移动端导航">
        <div class="mobile-nav__head">
          <router-link to="/dashboard" class="app-sidebar__brand" @click="closeMobileNav">
            <BrandLogo />
          </router-link>
          <button
            type="button"
            class="mobile-nav__close"
            aria-label="关闭导航"
            @click="closeMobileNav"
          >
            <el-icon><Close /></el-icon>
          </button>
        </div>
        <SidebarNav @navigate="closeMobileNav" />
        <div class="app-sidebar__note mobile-nav__note">
          <span class="app-sidebar__note-icon">
            <el-icon><Sunny /></el-icon>
          </span>
          <div>
            <strong>让闲置继续生长</strong>
            <p>每一次转手，都是好物的第二次出发。</p>
          </div>
        </div>
      </aside>
    </div>

    <div class="app-main">
      <header class="app-topbar">
        <div class="app-topbar__left">
          <button
            type="button"
            class="app-topbar__menu"
            aria-label="打开导航"
            @click="mobileNavOpen = true"
          >
            <span class="hamburger" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
            </span>
          </button>
          <div class="app-topbar__titles">
            <span>{{ todayText }}</span>
            <strong>{{ pageTitle }}</strong>
          </div>
        </div>

        <div class="app-topbar__right">
          <el-tooltip
            :content="settingsStore.isDark ? '切换为浅色模式' : '切换为深色模式'"
            placement="bottom"
            :show-after="300"
          >
            <button
              type="button"
              class="app-topbar__icon-btn"
              :aria-label="settingsStore.isDark ? '切换为浅色模式' : '切换为深色模式'"
              @click="settingsStore.toggleTheme()"
            >
              <el-icon>
                <Sunny v-if="settingsStore.isDark" />
                <Moon v-else />
              </el-icon>
            </button>
          </el-tooltip>

          <el-dropdown trigger="click" @command="handleUserCommand">
            <button type="button" class="user-chip">
              <el-avatar :size="36" :src="userStore.profile?.avatar">
                {{ userInitial }}
              </el-avatar>
              <span class="user-chip__text">
                <strong>{{ userStore.displayName }}</strong>
                <small>{{ roleLabel }}</small>
              </span>
              <el-icon class="user-chip__arrow"><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人资料
                </el-dropdown-item>
                <el-dropdown-item command="appearance">
                  <el-icon><Brush /></el-icon>
                  主题外观
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="app-content">
        <router-view v-slot="{ Component, route: currentRoute }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" :key="currentRoute.path" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: var(--app-bg);
}

.app-sidebar {
  --brand-logo-color: #ffffff;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 30;
  display: flex;
  width: var(--sidebar-width);
  flex-direction: column;
  padding: 28px 0 22px;
  overflow: hidden;
  color: #ffffff;
  background:
    radial-gradient(circle at 10% 0%, rgba(226, 168, 89, 0.18), transparent 25%),
    linear-gradient(175deg, #12372c 0%, #0e2c24 55%, #0c261f 100%);
  box-shadow: 18px 0 50px rgba(13, 43, 34, 0.09);
}

.app-sidebar::after {
  position: absolute;
  right: -120px;
  bottom: -80px;
  width: 320px;
  height: 320px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  content: '';
  pointer-events: none;
}

.app-sidebar__brand {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-self: flex-start;
  margin: 0 24px 44px;
  color: inherit;
  text-decoration: none;
}

.app-sidebar__label {
  margin: 0 30px 8px;
  color: rgba(255, 255, 255, 0.35);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.app-sidebar__spacer {
  flex: 1;
  min-height: 24px;
}

.app-sidebar__note {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 11px;
  margin: 0 18px 22px;
  padding: 15px 14px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.055);
  backdrop-filter: blur(8px);
}

.app-sidebar__note-icon {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  place-items: center;
  border-radius: 10px;
  background: rgba(231, 184, 110, 0.17);
  color: #f0cb8d;
  font-size: 1rem;
}

.app-sidebar__note strong {
  display: block;
  color: rgba(255, 255, 255, 0.88);
  font-size: 0.78rem;
  letter-spacing: 0.02em;
}

.app-sidebar__note p {
  margin: 6px 0 0;
  color: rgba(255, 255, 255, 0.45);
  font-size: 0.68rem;
  line-height: 1.65;
}

.app-sidebar__version {
  position: relative;
  z-index: 1;
  margin: 0;
  color: rgba(255, 255, 255, 0.27);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-align: center;
}

.app-main {
  min-height: 100vh;
  margin-left: var(--sidebar-width);
}

.app-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  height: var(--topbar-height);
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 0 34px;
  border-bottom: 1px solid color-mix(in srgb, var(--app-border) 76%, transparent);
  background: color-mix(in srgb, var(--app-bg) 84%, transparent);
  backdrop-filter: blur(18px);
}

.app-topbar__left,
.app-topbar__right {
  display: flex;
  align-items: center;
  min-width: 0;
}

.app-topbar__left {
  gap: 13px;
}

.app-topbar__right {
  flex: 0 0 auto;
  gap: 12px;
}

.app-topbar__menu {
  display: none;
  width: 39px;
  height: 39px;
  padding: 0;
  place-items: center;
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-surface);
  color: var(--app-text);
  cursor: pointer;
  font-size: 1.1rem;
}

.hamburger {
  display: flex;
  width: 17px;
  flex-direction: column;
  gap: 4px;
}

.hamburger i {
  display: block;
  width: 17px;
  height: 2px;
  border-radius: 999px;
  background: currentColor;
}

.hamburger i:nth-child(2) {
  width: 12px;
}

.app-topbar__titles {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.app-topbar__titles span {
  color: var(--app-text-muted);
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.app-topbar__titles strong {
  overflow: hidden;
  color: var(--app-text);
  font-size: 0.96rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-topbar__icon-btn {
  display: grid;
  width: 38px;
  height: 38px;
  padding: 0;
  place-items: center;
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-surface);
  color: var(--app-text-soft);
  cursor: pointer;
  font-size: 1.05rem;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}

.app-topbar__icon-btn:hover {
  border-color: color-mix(in srgb, var(--el-color-primary) 34%, var(--app-border));
  color: var(--el-color-primary);
  transform: translateY(-1px);
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 10px 5px 6px;
  border: 1px solid transparent;
  border-radius: 14px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.user-chip:hover {
  background: var(--app-surface);
}

.user-chip :deep(.el-avatar) {
  flex: 0 0 auto;
  background: var(--brand-soft);
}

.user-chip__text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  line-height: 1.1;
}

.user-chip__text strong {
  color: var(--app-text);
  font-size: 0.8rem;
  font-weight: 700;
}

.user-chip__text small {
  color: var(--app-text-muted);
  font-size: 0.62rem;
}

.user-chip__arrow {
  margin-left: 3px;
  color: var(--app-text-muted);
  font-size: 0.7rem;
}

.app-content {
  width: 100%;
  max-width: 1480px;
  margin: 0 auto;
  padding: 30px 34px 52px;
}

.mobile-nav-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: rgba(8, 24, 19, 0.5);
  backdrop-filter: blur(4px);
}

.mobile-nav {
  --brand-logo-color: #ffffff;
  display: flex;
  width: min(84vw, 286px);
  height: 100%;
  flex-direction: column;
  padding: 22px 0;
  color: #ffffff;
  background:
    radial-gradient(circle at 10% 0%, rgba(226, 168, 89, 0.18), transparent 25%),
    linear-gradient(175deg, #12372c 0%, #0e2c24 55%, #0c261f 100%);
  animation: slide-in-left 0.24s ease both;
}

.mobile-nav__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 18px 30px;
}

.mobile-nav__head .app-sidebar__brand {
  margin: 0;
}

.mobile-nav__close {
  display: grid;
  width: 34px;
  height: 34px;
  padding: 0;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
  cursor: pointer;
}

.mobile-nav__note {
  margin-top: auto;
}

@keyframes slide-in-left {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(0);
  }
}

@media (max-width: 1120px) {
  .app-content {
    padding-inline: 26px;
  }

  .app-topbar {
    padding-inline: 26px;
  }
}

@media (max-width: 1024px) {
  .app-sidebar {
    display: none;
  }

  .app-main {
    margin-left: 0;
  }

  .app-topbar__menu {
    display: grid;
  }
}

@media (max-width: 720px) {
  .app-topbar {
    height: 66px;
    padding-inline: 16px;
  }

  .app-topbar__titles span {
    display: none;
  }

  .app-content {
    padding: 20px 16px 40px;
  }

  .user-chip__text,
  .user-chip__arrow {
    display: none;
  }

  .user-chip {
    padding: 4px;
  }

  .app-topbar__right {
    gap: 6px;
  }
}
</style>
