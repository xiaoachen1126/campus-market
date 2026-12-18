import { describe, expect, it } from 'vitest'
import { formatCurrency, formatDate, formatMoney, getGreeting, getInitial } from '@/utils/format'

describe('格式化工具', () => {
  it('金额会保留必要的小数位并添加千分位', () => {
    expect(formatMoney(1234.5)).toBe('1,234.5')
    expect(formatMoney(0)).toBe('0')
    expect(formatMoney('18')).toBe('18')
    expect(formatCurrency(3681)).toBe('¥3,681')
  })

  it('非法金额会回退为 0', () => {
    expect(formatMoney('abc')).toBe('0')
    expect(formatMoney(null)).toBe('0')
  })

  it('日期按本地时间格式化，并可选择是否显示时间', () => {
    const date = new Date(2026, 11, 14, 12, 20)
    expect(formatDate(date)).toBe('2026-12-14')
    expect(formatDate(date, true)).toBe('2026-12-14 12:20')
    expect(formatDate('')).toBe('—')
    expect(formatDate('not-a-date')).toBe('—')
  })

  it('根据时间返回问候语', () => {
    expect(getGreeting(new Date(2026, 0, 1, 3))).toBe('夜深了')
    expect(getGreeting(new Date(2026, 0, 1, 9))).toBe('上午好')
    expect(getGreeting(new Date(2026, 0, 1, 12))).toBe('中午好')
    expect(getGreeting(new Date(2026, 0, 1, 16))).toBe('下午好')
    expect(getGreeting(new Date(2026, 0, 1, 20))).toBe('晚上好')
  })

  it('昵称首字用于头像占位', () => {
    expect(getInitial('林小满')).toBe('林')
    expect(getInitial('  ')).toBe('尘')
  })
})
