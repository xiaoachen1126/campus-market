<script setup>
import { Brush, User } from '@element-plus/icons-vue'
import PageHeader from '@/components/PageHeader.vue'
</script>

<template>
  <div class="settings-view">
    <PageHeader
      eyebrow="SETTINGS / 个人中心"
      title="设置"
      description="管理个人资料与界面外观。昵称、头像、主题色都会被保存，刷新页面后继续生效。"
    />

    <section class="panel settings-shell">
      <nav class="settings-tabs" aria-label="设置导航">
        <router-link to="/settings/profile" class="settings-tab" active-class="is-active">
          <span class="settings-tab__icon">
            <el-icon><User /></el-icon>
          </span>
          <span class="settings-tab__copy">
            <strong>个人资料</strong>
            <small>昵称、头像与简介</small>
          </span>
        </router-link>
        <router-link to="/settings/appearance" class="settings-tab" active-class="is-active">
          <span class="settings-tab__icon">
            <el-icon><Brush /></el-icon>
          </span>
          <span class="settings-tab__copy">
            <strong>主题外观</strong>
            <small>明暗主题与主色调</small>
          </span>
        </router-link>
      </nav>

      <div class="settings-content">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </section>
  </div>
</template>

<style scoped>
.settings-shell {
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  overflow: hidden;
}

.settings-tabs {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 22px 14px;
  border-right: 1px solid var(--app-border);
  background: var(--app-surface-soft);
}

.settings-tab {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid transparent;
  border-radius: 15px;
  color: var(--app-text-soft);
  text-decoration: none;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.settings-tab:hover {
  background: var(--app-surface);
  color: var(--app-text);
}

.settings-tab.is-active {
  border-color: var(--app-border);
  background: var(--app-surface);
  color: var(--el-color-primary);
  box-shadow: var(--app-shadow);
}

.settings-tab__icon {
  display: grid;
  width: 37px;
  height: 37px;
  flex: 0 0 37px;
  place-items: center;
  border-radius: 12px;
  background: var(--brand-soft);
  color: var(--el-color-primary);
  font-size: 1.04rem;
}

.settings-tab__copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.settings-tab__copy strong {
  color: var(--app-text);
  font-size: 0.82rem;
  font-weight: 700;
}

.settings-tab.is-active .settings-tab__copy strong {
  color: var(--el-color-primary);
}

.settings-tab__copy small {
  color: var(--app-text-muted);
  font-size: 0.63rem;
}

.settings-content {
  min-width: 0;
  padding: 30px 32px 34px;
}

@media (max-width: 900px) {
  .settings-shell {
    grid-template-columns: 1fr;
  }

  .settings-tabs {
    flex-direction: row;
    padding: 13px;
    border-right: none;
    border-bottom: 1px solid var(--app-border);
  }

  .settings-tab {
    flex: 1;
  }

  .settings-content {
    padding: 24px 22px 26px;
  }
}

@media (max-width: 560px) {
  .settings-tabs {
    flex-direction: column;
  }

  .settings-content {
    padding: 20px 16px 22px;
  }
}
</style>
