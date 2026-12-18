import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  createItemApi,
  deleteItemApi,
  fetchDashboardStatsApi,
  fetchItemDetailApi,
  fetchItemsApi,
  fetchItemsByIdsApi,
  updateItemApi
} from '@/api/items'
import { readJSON, writeJSON } from '@/utils/storage'

const favoriteStorageKey = (userId) => `campus-market-favorites-${userId}`

const EMPTY_DASHBOARD = {
  total: 0,
  onSale: 0,
  sold: 0,
  totalValue: 0,
  categoryStats: [],
  recent: []
}

export const useMarketStore = defineStore('market', () => {
  /* state */
  const items = ref([])
  const total = ref(0)
  const loading = ref(false)
  const dashboard = ref({ ...EMPTY_DASHBOARD })
  const dashboardLoading = ref(false)
  const favoriteIds = ref([])
  const favoriteItems = ref([])
  const favoritesLoading = ref(false)
  const favoriteOwnerId = ref(null)
  let listRequestSeq = 0

  /* getters */
  const favoriteCount = computed(() => favoriteIds.value.length)

  /* actions */
  function loadFavoritesForUser(userId) {
    favoriteOwnerId.value = userId ?? null
    favoriteItems.value = []
    if (!userId) {
      favoriteIds.value = []
      return
    }
    const saved = readJSON(favoriteStorageKey(userId), [])
    const normalized = Array.isArray(saved) ? saved.map(Number).filter(Number.isFinite) : []
    favoriteIds.value = [...new Set(normalized)]
  }

  function persistFavorites() {
    if (!favoriteOwnerId.value) return
    writeJSON(favoriteStorageKey(favoriteOwnerId.value), favoriteIds.value)
  }

  function isFavorite(itemId) {
    return favoriteIds.value.includes(Number(itemId))
  }

  function toggleFavorite(itemId) {
    const id = Number(itemId)
    if (!Number.isFinite(id) || !favoriteOwnerId.value) return false

    if (favoriteIds.value.includes(id)) {
      favoriteIds.value = favoriteIds.value.filter((favoriteId) => favoriteId !== id)
      favoriteItems.value = favoriteItems.value.filter((item) => Number(item.id) !== id)
      persistFavorites()
      return false
    }

    favoriteIds.value = [...favoriteIds.value, id]
    persistFavorites()
    return true
  }

  async function fetchItems(params) {
    const requestSeq = ++listRequestSeq
    loading.value = true
    try {
      const data = await fetchItemsApi(params)
      if (requestSeq === listRequestSeq) {
        items.value = data.list || []
        total.value = data.total || 0
      }
      return data
    } finally {
      if (requestSeq === listRequestSeq) loading.value = false
    }
  }

  async function fetchItemDetail(id) {
    return fetchItemDetailApi(id)
  }

  async function fetchFavoriteItems() {
    if (!favoriteIds.value.length) {
      favoriteItems.value = []
      return []
    }

    favoritesLoading.value = true
    try {
      const list = await fetchItemsByIdsApi(favoriteIds.value)
      favoriteItems.value = list || []

      // 物品可能已被删除，顺手清理失效的收藏记录。
      const existingIds = new Set((list || []).map((item) => Number(item.id)))
      const nextIds = favoriteIds.value.filter((id) => existingIds.has(id))
      if (nextIds.length !== favoriteIds.value.length) {
        favoriteIds.value = nextIds
        persistFavorites()
      }
      return list || []
    } finally {
      favoritesLoading.value = false
    }
  }

  async function createItem(payload) {
    const created = await createItemApi(payload)
    return created
  }

  async function updateItem(id, payload) {
    const updated = await updateItemApi(id, payload)
    const index = items.value.findIndex((item) => Number(item.id) === Number(id))
    if (index !== -1) items.value[index] = updated
    return updated
  }

  async function deleteItem(id) {
    const result = await deleteItemApi(id)
    items.value = items.value.filter((item) => Number(item.id) !== Number(id))
    total.value = Math.max(0, total.value - 1)

    if (favoriteIds.value.includes(Number(id))) {
      favoriteIds.value = favoriteIds.value.filter((favoriteId) => favoriteId !== Number(id))
      favoriteItems.value = favoriteItems.value.filter((item) => Number(item.id) !== Number(id))
      persistFavorites()
    }
    return result
  }

  async function fetchDashboard() {
    dashboardLoading.value = true
    try {
      const data = await fetchDashboardStatsApi()
      dashboard.value = { ...EMPTY_DASHBOARD, ...data }
      return dashboard.value
    } finally {
      dashboardLoading.value = false
    }
  }

  return {
    items,
    total,
    loading,
    dashboard,
    dashboardLoading,
    favoriteIds,
    favoriteItems,
    favoritesLoading,
    favoriteOwnerId,
    favoriteCount,
    loadFavoritesForUser,
    isFavorite,
    toggleFavorite,
    fetchItems,
    fetchItemDetail,
    fetchFavoriteItems,
    createItem,
    updateItem,
    deleteItem,
    fetchDashboard
  }
})
