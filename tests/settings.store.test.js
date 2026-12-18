import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSettingsStore } from '@/stores/settings'
import { DEFAULT_PRIMARY_COLOR } from '@/utils/theme'

describe('settings store', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
    document.documentElement.removeAttribute('style')
    setActivePinia(createPinia())
  })

  it('默认使用浅色主题与默认主色', () => {
    const store = useSettingsStore()
    expect(store.theme).toBe('light')
    expect(store.primaryColor).toBe(DEFAULT_PRIMARY_COLOR)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('切换深色主题后立即全局生效并持久化', () => {
    const store = useSettingsStore()
    store.setTheme('dark')

    expect(store.isDark).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('campus-market-theme')).toBe('dark')
    expect(localStorage.getItem('campus-market-primary-color')).toBeNull()
  })

  it('修改主色后更新 Element Plus 主色变量并持久化', () => {
    const store = useSettingsStore()
    store.setPrimaryColor('#2f6fbc')

    expect(store.primaryColor).toBe('#2f6fbc')
    expect(document.documentElement.style.getPropertyValue('--el-color-primary')).toBe('#2f6fbc')
    expect(localStorage.getItem('campus-market-primary-color')).toBe('#2f6fbc')
  })

  it('刷新后可恢复主题和主色', () => {
    localStorage.setItem('campus-market-theme', 'dark')
    localStorage.setItem('campus-market-primary-color', '#c26a1b')
    setActivePinia(createPinia())
    const store = useSettingsStore()

    expect(store.theme).toBe('dark')
    expect(store.primaryColor).toBe('#c26a1b')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('恢复默认外观会清空自定义配色效果', () => {
    const store = useSettingsStore()
    store.setTheme('dark')
    store.setPrimaryColor('#c26a1b')
    store.resetAppearance()

    expect(store.theme).toBe('light')
    expect(store.primaryColor).toBe(DEFAULT_PRIMARY_COLOR)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('campus-market-theme')).toBe('light')
  })

  it('非法主色不会被写入', () => {
    const store = useSettingsStore()
    const initial = store.primaryColor
    store.setPrimaryColor('invalid')
    expect(store.primaryColor).toBe(initial)
  })
})
