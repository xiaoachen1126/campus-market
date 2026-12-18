<script setup>
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Check, InfoFilled, Moon, RefreshLeft, Sunny } from '@element-plus/icons-vue'
import { useSettingsStore } from '@/stores/settings'
import { PRESET_COLORS } from '@/utils/theme'

const settingsStore = useSettingsStore()

const predefineColors = PRESET_COLORS.map((color) => color.value)

const themeProxy = computed({
  get: () => settingsStore.theme,
  set: (value) => {
    if (value) settingsStore.setTheme(value)
  }
})

const colorProxy = computed({
  get: () => settingsStore.primaryColor,
  set: (value) => {
    if (value) settingsStore.setPrimaryColor(value)
  }
})

function chooseColor(color) {
  settingsStore.setPrimaryColor(color)
}

function resetAppearance() {
  settingsStore.resetAppearance()
  ElMessage.success('已恢复默认外观')
}
</script>

<template>
  <div class="appearance-view">
    <div class="appearance-block">
      <div class="appearance-block__head">
        <span class="appearance-block__icon">
          <el-icon>
            <Sunny v-if="!settingsStore.isDark" />
            <Moon v-else />
          </el-icon>
        </span>
        <div class="appearance-block__copy">
          <h3>主题模式</h3>
          <p>选择浅色或深色外观，整个界面会立即切换。</p>
        </div>
        <el-radio-group v-model="themeProxy" class="theme-switch">
          <el-radio-button value="light">
            <el-icon><Sunny /></el-icon>
            浅色
          </el-radio-button>
          <el-radio-button value="dark">
            <el-icon><Moon /></el-icon>
            深色
          </el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div class="appearance-block">
      <div class="appearance-block__head">
        <span class="appearance-block__icon appearance-block__icon--warm">
          <el-icon><Sunny /></el-icon>
        </span>
        <div class="appearance-block__copy">
          <h3>主色调</h3>
          <p>主色会同步应用到按钮、导航高亮、标签与图表等位置。</p>
        </div>
      </div>

      <div class="color-panel">
        <div class="color-swatches" role="group" aria-label="预设主色">
          <button
            v-for="color in PRESET_COLORS"
            :key="color.value"
            type="button"
            class="color-swatch"
            :class="{ 'is-active': settingsStore.primaryColor === color.value }"
            :style="{ '--swatch': color.value }"
            :aria-label="`切换主色为${color.name}`"
            :aria-pressed="settingsStore.primaryColor === color.value"
            :title="color.name"
            @click="chooseColor(color.value)"
          >
            <el-icon v-if="settingsStore.primaryColor === color.value"><Check /></el-icon>
          </button>
        </div>

        <div class="color-custom">
          <el-color-picker v-model="colorProxy" :predefine="predefineColors" />
          <div class="color-custom__text">
            <span>自定义颜色</span>
            <code>{{ settingsStore.primaryColor.toUpperCase() }}</code>
          </div>
        </div>
      </div>
    </div>

    <div class="appearance-block appearance-block--preview">
      <div class="preview-heading">
        <div>
          <h3>实时预览</h3>
          <p>当前主题下的主色、文字与卡片对比效果。</p>
        </div>
        <span class="preview-chip">{{ settingsStore.themeLabel }}</span>
      </div>

      <div class="theme-preview" aria-hidden="true">
        <div class="theme-preview__sidebar">
          <div class="preview-brand"></div>
          <div class="preview-line"></div>
          <div class="preview-line is-active"></div>
          <div class="preview-line"></div>
          <div class="preview-line preview-line--short"></div>
        </div>
        <div class="theme-preview__main">
          <div class="preview-card">
            <div class="preview-card__head">
              <div>
                <small>闲置物品</small>
                <strong>高等数学（第七版）</strong>
              </div>
              <span class="preview-status">在售</span>
            </div>
            <div class="preview-price">
              ¥ 18
              <span>¥ 49.8</span>
            </div>
            <p>用过的教材，也可以成为另一位同学的新学期起点。</p>
            <div class="preview-actions">
              <span class="preview-button">收藏好物</span>
              <span class="preview-button preview-button--ghost">查看详情</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <footer class="appearance-footer">
      <p>
        <el-icon><InfoFilled /></el-icon>
        <span>主题模式与主色保存在 localStorage 中，刷新页面后会自动恢复。</span>
      </p>
      <el-button :icon="RefreshLeft" @click="resetAppearance">恢复默认外观</el-button>
    </footer>
  </div>
</template>

<style scoped>
.appearance-view {
  display: flex;
  flex-direction: column;
}

.appearance-block {
  padding: 0 0 25px;
  border-bottom: 1px solid var(--app-border);
}

.appearance-block + .appearance-block {
  padding-top: 25px;
}

.appearance-block__head {
  display: flex;
  align-items: center;
  gap: 13px;
}

.appearance-block__icon {
  display: grid;
  width: 39px;
  height: 39px;
  flex: 0 0 39px;
  place-items: center;
  border-radius: 12px;
  background: var(--brand-soft);
  color: var(--el-color-primary);
  font-size: 1.04rem;
}

.appearance-block__icon--warm {
  background: rgba(210, 138, 56, 0.13);
  color: #c2823b;
}

.appearance-block__copy {
  min-width: 0;
  flex: 1;
}

.appearance-block__copy h3,
.preview-heading h3 {
  margin: 0;
  color: var(--app-text);
  font-size: 0.96rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.appearance-block__copy p,
.preview-heading p {
  margin: 5px 0 0;
  color: var(--app-text-soft);
  font-size: 0.74rem;
  line-height: 1.65;
}

.theme-switch {
  flex: 0 0 auto;
}

.theme-switch :deep(.el-radio-button__inner) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 17px;
  font-size: 0.78rem;
}

.color-panel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-top: 19px;
  padding: 17px 19px;
  border-radius: 16px;
  background: var(--app-surface-soft);
}

.color-swatches {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.color-swatch {
  display: grid;
  width: 32px;
  height: 32px;
  padding: 0;
  place-items: center;
  border: 3px solid var(--app-surface-soft);
  border-radius: 50%;
  background: var(--swatch);
  color: #ffffff;
  cursor: pointer;
  font-size: 0.78rem;
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--swatch) 26%, transparent);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.color-swatch:hover {
  transform: translateY(-2px) scale(1.04);
}

.color-swatch.is-active {
  box-shadow:
    0 0 0 2px var(--app-surface-soft),
    0 0 0 4px var(--swatch);
}

.color-custom {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-left: 18px;
  border-left: 1px solid var(--app-border);
}

.color-custom__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.color-custom__text span {
  color: var(--app-text-muted);
  font-size: 0.64rem;
}

.color-custom__text code {
  color: var(--app-text);
  font-family: 'Consolas', 'SFMono-Regular', monospace;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.appearance-block--preview {
  padding-bottom: 20px;
}

.preview-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.preview-chip {
  flex: 0 0 auto;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--brand-soft);
  color: var(--el-color-primary);
  font-size: 0.67rem;
  font-weight: 700;
}

.theme-preview {
  display: flex;
  min-height: 214px;
  margin-top: 17px;
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: 18px;
  background: var(--app-surface-soft);
}

.theme-preview__sidebar {
  width: 132px;
  flex: 0 0 132px;
  padding: 19px 14px;
  background: linear-gradient(175deg, #12372c, #0e2c24);
}

.preview-brand {
  width: 34px;
  height: 34px;
  margin-bottom: 22px;
  border-radius: 10px;
  background: #f7f2e3;
}

.preview-line {
  width: 76%;
  height: 8px;
  margin-bottom: 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.19);
}

.preview-line--short {
  width: 48%;
}

.preview-line.is-active {
  width: 100%;
  height: 28px;
  border-radius: 9px;
  background: var(--el-color-primary);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.14);
}

.theme-preview__main {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  padding: 18px;
  background: var(--app-bg);
}

.preview-card {
  width: 100%;
  max-width: 390px;
  padding: 16px;
  border: 1px solid var(--app-border);
  border-radius: 15px;
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.preview-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.preview-card__head small {
  display: block;
  margin-bottom: 3px;
  color: var(--app-text-muted);
  font-size: 0.6rem;
}

.preview-card__head strong {
  color: var(--app-text);
  font-size: 0.82rem;
  font-weight: 700;
}

.preview-status {
  flex: 0 0 auto;
  padding: 4px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--el-color-primary) 13%, transparent);
  color: var(--el-color-primary);
  font-size: 0.57rem;
  font-weight: 700;
}

.preview-price {
  margin-top: 10px;
  color: var(--el-color-primary);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: 1.3rem;
  font-weight: 700;
}

.preview-price span {
  margin-left: 5px;
  color: var(--app-text-muted);
  font-size: 0.67rem;
  font-weight: 400;
  text-decoration: line-through;
}

.preview-card p {
  margin: 7px 0 13px;
  color: var(--app-text-soft);
  font-size: 0.67rem;
  line-height: 1.65;
}

.preview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preview-button {
  padding: 6px 12px;
  border-radius: 8px;
  background: var(--el-color-primary);
  color: #ffffff;
  font-size: 0.62rem;
  font-weight: 700;
}

.preview-button--ghost {
  border: 1px solid var(--app-border);
  background: var(--app-surface);
  color: var(--app-text-soft);
}

.appearance-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-top: 21px;
}

.appearance-footer p {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin: 0;
  color: var(--app-text-muted);
  font-size: 0.69rem;
  line-height: 1.6;
}

.appearance-footer p .el-icon {
  flex: 0 0 auto;
  margin-top: 2px;
  color: var(--el-color-primary);
}

@media (max-width: 760px) {
  .appearance-block__head {
    flex-wrap: wrap;
  }

  .theme-switch {
    flex-basis: 100%;
    margin-top: 2px;
  }

  .color-panel {
    align-items: flex-start;
    flex-direction: column;
  }

  .color-custom {
    padding-top: 14px;
    padding-left: 0;
    border-top: 1px solid var(--app-border);
    border-left: none;
  }

  .theme-preview__sidebar {
    display: none;
  }

  .appearance-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
