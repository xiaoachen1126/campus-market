import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { deleteItemApi, fetchItemsApi, fetchItemsByIdsApi } from '@/api/items'
import { useMarketStore } from '@/stores/market'

vi.mock('@/api/items', () => ({
  createItemApi: vi.fn(),
  deleteItemApi: vi.fn(),
  fetchDashboardStatsApi: vi.fn(),
  fetchItemDetailApi: vi.fn(),
  fetchItemsApi: vi.fn(),
  fetchItemsByIdsApi: vi.fn(),
  updateItemApi: vi.fn()
}))

const itemA = {
  id: 1001,
  title: '高等数学',
  category: '教材书籍',
  price: 18,
  status: 'on_sale'
}
const itemB = {
  id: 1002,
  title: '线性代数',
  category: '教材书籍',
  price: 12,
  status: 'on_sale'
}

describe('market store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('加载列表后保存 items 与 total', async () => {
    fetchItemsApi.mockResolvedValue({ list: [itemA], total: 26 })
    const store = useMarketStore()

    await store.fetchItems({ page: 1, pageSize: 8 })

    expect(store.items).toEqual([itemA])
    expect(store.total).toBe(26)
    expect(store.loading).toBe(false)
  })

  it('只采用最后一次列表请求的结果，避免旧响应覆盖新响应', async () => {
    let resolveFirst
    const firstRequest = new Promise((resolve) => {
      resolveFirst = resolve
    })
    fetchItemsApi
      .mockReturnValueOnce(firstRequest)
      .mockResolvedValueOnce({ list: [itemB], total: 1 })
    const store = useMarketStore()

    const first = store.fetchItems({ page: 1 })
    const second = store.fetchItems({ page: 2 })
    await second
    resolveFirst({ list: [itemA], total: 26 })
    await first

    expect(store.items).toEqual([itemB])
    expect(store.total).toBe(1)
    expect(store.loading).toBe(false)
  })

  it('收藏按用户分别持久化，并支持取消收藏', () => {
    const store = useMarketStore()
    store.loadFavoritesForUser(1)

    expect(store.toggleFavorite(1001)).toBe(true)
    expect(store.favoriteCount).toBe(1)
    expect(store.isFavorite(1001)).toBe(true)
    expect(JSON.parse(localStorage.getItem('campus-market-favorites-1'))).toEqual([1001])

    expect(store.toggleFavorite(1001)).toBe(false)
    expect(store.favoriteCount).toBe(0)
    expect(JSON.parse(localStorage.getItem('campus-market-favorites-1'))).toEqual([])
  })

  it('切换用户会读取各自的收藏', () => {
    localStorage.setItem('campus-market-favorites-1', JSON.stringify([1001]))
    localStorage.setItem('campus-market-favorites-2', JSON.stringify([1002]))
    const store = useMarketStore()

    store.loadFavoritesForUser(1)
    expect(store.favoriteIds).toEqual([1001])

    store.loadFavoritesForUser(2)
    expect(store.favoriteIds).toEqual([1002])

    store.loadFavoritesForUser(null)
    expect(store.favoriteIds).toEqual([])
  })

  it('获取收藏详情时会清理已被删除物品的收藏记录', async () => {
    localStorage.setItem('campus-market-favorites-1', JSON.stringify([1001, 9999]))
    fetchItemsByIdsApi.mockResolvedValue([itemA])
    const store = useMarketStore()
    store.loadFavoritesForUser(1)

    const list = await store.fetchFavoriteItems()

    expect(list).toEqual([itemA])
    expect(store.favoriteIds).toEqual([1001])
    expect(JSON.parse(localStorage.getItem('campus-market-favorites-1'))).toEqual([1001])
  })

  it('删除物品时同步移除收藏并刷新总数', async () => {
    fetchItemsApi.mockResolvedValue({ list: [itemA, itemB], total: 2 })
    deleteItemApi.mockResolvedValue({ id: 1001 })
    const store = useMarketStore()
    await store.fetchItems({})
    store.loadFavoritesForUser(1)
    store.toggleFavorite(1001)

    await store.deleteItem(1001)

    expect(store.items).toEqual([itemB])
    expect(store.total).toBe(1)
    expect(store.favoriteIds).toEqual([])
    expect(JSON.parse(localStorage.getItem('campus-market-favorites-1'))).toEqual([])
  })
})
