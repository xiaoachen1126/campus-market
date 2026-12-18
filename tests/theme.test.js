import { beforeEach, describe, expect, it } from 'vitest'
import { applyAppearance, buildPrimaryScale, isValidHexColor, mixHexColors } from '@/utils/theme'

describe('主题颜色工具', () => {
  beforeEach(() => {
    document.documentElement.className = ''
    document.documentElement.removeAttribute('style')
    document.documentElement.removeAttribute('data-theme')
  })

  it('校验十六进制颜色', () => {
    expect(isValidHexColor('#237a5b')).toBe(true)
    expect(isValidHexColor('#fff')).toBe(true)
    expect(isValidHexColor('237a5b')).toBe(false)
    expect(isValidHexColor('#12345')).toBe(false)
    expect(isValidHexColor('')).toBe(false)
  })

  it('按比例混合两种颜色', () => {
    expect(mixHexColors('#237a5b', '#ffffff', 0.5)).toBe('#91bdad')
    expect(mixHexColors('#000000', '#ffffff', 0)).toBe('#000000')
    expect(mixHexColors('#000000', '#ffffff', 1)).toBe('#ffffff')
  })

  it('生成 Element Plus 需要的色阶变量', () => {
    const lightScale = buildPrimaryScale('#237a5b', false)
    expect(lightScale['--el-color-primary']).toBe('#237a5b')
    expect(lightScale['--el-color-primary-light-9']).toBeDefined()
    expect(lightScale['--el-color-primary-dark-2']).toBeDefined()

    const darkScale = buildPrimaryScale('#237a5b', true)
    expect(darkScale['--el-color-primary-light-3']).not.toBe(
      lightScale['--el-color-primary-light-3']
    )
  })

  it('应用深色主题时切换 html.dark 并写入主色变量', () => {
    applyAppearance('dark', '#2f6fbc')
    const root = document.documentElement
    expect(root.classList.contains('dark')).toBe(true)
    expect(root.dataset.theme).toBe('dark')
    expect(root.style.getPropertyValue('--el-color-primary')).toBe('#2f6fbc')
    expect(root.style.getPropertyValue('--el-color-primary-light-9')).not.toBe('')
    expect(root.style.getPropertyValue('--brand-soft')).not.toBe('')
  })

  it('非法颜色会回退为默认主色', () => {
    applyAppearance('light', 'not-a-color')
    expect(document.documentElement.style.getPropertyValue('--el-color-primary')).toBe('#237a5b')
  })
})
