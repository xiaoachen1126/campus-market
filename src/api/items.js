import request from './request'

export function fetchItemsApi(params) {
  return request.get('/items', { params })
}

export function fetchItemDetailApi(id) {
  return request.get(`/items/${id}`)
}

export function fetchItemsByIdsApi(ids) {
  return request.post('/items/batch', { ids })
}

export function createItemApi(data) {
  return request.post('/items', data)
}

export function updateItemApi(id, data) {
  return request.put(`/items/${id}`, data)
}

export function deleteItemApi(id) {
  return request.delete(`/items/${id}`)
}

export function fetchDashboardStatsApi() {
  return request.get('/dashboard/stats')
}
