import { assetUrl } from '@/utils/asset'

export const CATEGORY_OPTIONS = [
  { label: '教材书籍', value: '教材书籍', color: '#4e8c74', cover: assetUrl('/covers/books.svg') },
  { label: '数码电子', value: '数码电子', color: '#5b7fd1', cover: assetUrl('/covers/digital.svg') },
  { label: '生活日用', value: '生活日用', color: '#d9924c', cover: assetUrl('/covers/daily.svg') },
  { label: '运动户外', value: '运动户外', color: '#2f9485', cover: assetUrl('/covers/sports.svg') },
  { label: '服饰鞋包', value: '服饰鞋包', color: '#cc6f92', cover: assetUrl('/covers/clothing.svg') },
  { label: '其他闲置', value: '其他闲置', color: '#8d8fa0', cover: assetUrl('/covers/other.svg') }
]

export const CATEGORY_META = Object.fromEntries(
  CATEGORY_OPTIONS.map((category) => [category.value, category])
)

export const CATEGORY_VALUES = CATEGORY_OPTIONS.map((category) => category.value)

export const CONDITION_OPTIONS = ['全新', '九成新', '八成新', '七成新', '轻微使用痕迹']

export const STATUS_OPTIONS = [
  { label: '在售', value: 'on_sale', color: '#2f8f6b' },
  { label: '已售出', value: 'sold', color: '#8b929c' }
]

export const STATUS_META = Object.fromEntries(
  STATUS_OPTIONS.map((status) => [status.value, status])
)

export const AVATAR_OPTIONS = [
  { label: '小禾', url: assetUrl('/avatars/avatar-1.svg') },
  { label: '小满', url: assetUrl('/avatars/avatar-2.svg') },
  { label: '阿树', url: assetUrl('/avatars/avatar-3.svg') },
  { label: '星野', url: assetUrl('/avatars/avatar-4.svg') }
]

export const DEFAULT_AVATAR = AVATAR_OPTIONS[0].url

export const PAGE_SIZES = [6, 8, 12]

export const SORT_FIELDS = ['price', 'createdAt', 'views']

export const SORT_ORDERS = ['asc', 'desc']

export function getCategoryMeta(category) {
  return (
    CATEGORY_META[category] || {
      label: category || '其他闲置',
      value: category,
      color: CATEGORY_META['其他闲置'].color,
      cover: CATEGORY_META['其他闲置'].cover
    }
  )
}

export function getCoverByCategory(category) {
  return getCategoryMeta(category).cover
}

export function getStatusMeta(status) {
  return STATUS_META[status] || { label: '未知', value: status, color: '#8b929c' }
}