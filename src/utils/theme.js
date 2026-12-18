export const DEFAULT_PRIMARY_COLOR = '#237a5b'
export const DEFAULT_THEME = 'light'

export const PRESET_COLORS = [
  { name: '小尘绿', value: '#237a5b' },
  { name: '远山蓝', value: '#2f6fbc' },
  { name: '暮云紫', value: '#5b5bd6' },
  { name: '银杏橙', value: '#c26a1b' },
  { name: '山茶红', value: '#c04b72' },
  { name: '湖水青', value: '#0e7c86' }
]

export function isValidHexColor(color) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(color || ''))
}

function normalizeHex(color) {
  const value = String(color || '').replace('#', '')
  if (value.length === 3) {
    return value
      .split('')
      .map((char) => char + char)
      .join('')
  }
  return value.padEnd(6, '0').slice(0, 6)
}

function hexToRgb(color) {
  const hex = normalizeHex(color)
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16)
  }
}

function rgbToHex({ r, g, b }) {
  const toHex = (value) =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16)
      .padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export function mixHexColors(base, mix, amount) {
  const a = hexToRgb(base)
  const b = hexToRgb(mix)
  const weight = Math.min(1, Math.max(0, Number(amount) || 0))
  return rgbToHex({
    r: a.r * (1 - weight) + b.r * weight,
    g: a.g * (1 - weight) + b.g * weight,
    b: a.b * (1 - weight) + b.b * weight
  })
}

export function buildPrimaryScale(color, isDark) {
  const primary = isValidHexColor(color) ? color : DEFAULT_PRIMARY_COLOR
  const blendColor = isDark ? '#141414' : '#ffffff'
  const darkBlend = isDark ? '#ffffff' : '#000000'
  const scale = {
    '--el-color-primary': primary
  }

  for (const level of [3, 5, 7, 8, 9]) {
    scale[`--el-color-primary-light-${level}`] = mixHexColors(primary, blendColor, level / 10)
  }

  scale['--el-color-primary-dark-2'] = mixHexColors(primary, darkBlend, 0.2)
  return scale
}

export function applyAppearance(theme, color, root = document.documentElement) {
  if (!root) return
  const isDark = theme === 'dark'
  const primary = isValidHexColor(color) ? color : DEFAULT_PRIMARY_COLOR
  root.classList.toggle('dark', isDark)
  root.style.colorScheme = isDark ? 'dark' : 'light'
  root.dataset.theme = isDark ? 'dark' : 'light'

  const scale = buildPrimaryScale(primary, isDark)
  Object.entries(scale).forEach(([name, value]) => root.style.setProperty(name, value))

  root.style.setProperty(
    '--brand-soft',
    mixHexColors(primary, isDark ? '#17201e' : '#ffffff', isDark ? 0.86 : 0.9)
  )
}
