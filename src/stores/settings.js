import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_THEME,
  applyAppearance,
  isValidHexColor
} from '@/utils/theme'
import { readText, writeText } from '@/utils/storage'

const THEME_KEY = 'campus-market-theme'
const PRIMARY_COLOR_KEY = 'campus-market-primary-color'

export const useSettingsStore = defineStore('settings', () => {
  /* state：从 localStorage 恢复，刷新页面不丢失 */
  const storedTheme = readText(THEME_KEY, DEFAULT_THEME)
  const storedColor = readText(PRIMARY_COLOR_KEY, DEFAULT_PRIMARY_COLOR)
  const theme = ref(storedTheme === 'dark' ? 'dark' : 'light')
  const primaryColor = ref(isValidHexColor(storedColor) ? storedColor : DEFAULT_PRIMARY_COLOR)

  /* getters */
  const isDark = computed(() => theme.value === 'dark')
  const themeLabel = computed(() => (isDark.value ? '深色模式' : '浅色模式'))

  /* actions */
  function applyTheme() {
    applyAppearance(theme.value, primaryColor.value)
  }

  function setTheme(nextTheme) {
    theme.value = nextTheme === 'dark' ? 'dark' : 'light'
    writeText(THEME_KEY, theme.value)
    applyTheme()
  }

  function setPrimaryColor(color) {
    if (!isValidHexColor(color)) return
    primaryColor.value = String(color).toLowerCase()
    writeText(PRIMARY_COLOR_KEY, primaryColor.value)
    applyTheme()
  }

  function toggleTheme() {
    setTheme(isDark.value ? 'light' : 'dark')
  }

  function resetAppearance() {
    theme.value = DEFAULT_THEME
    primaryColor.value = DEFAULT_PRIMARY_COLOR
    writeText(THEME_KEY, theme.value)
    writeText(PRIMARY_COLOR_KEY, primaryColor.value)
    applyTheme()
  }

  // 首次创建 store 时立刻应用，避免刷新后短暂闪烁。
  applyTheme()

  return {
    theme,
    primaryColor,
    isDark,
    themeLabel,
    applyTheme,
    setTheme,
    setPrimaryColor,
    toggleTheme,
    resetAppearance
  }
})
