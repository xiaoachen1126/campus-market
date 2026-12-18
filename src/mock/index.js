import MockAdapter from 'axios-mock-adapter'
import request from '@/api/request'
import {
  AVATAR_OPTIONS,
  CATEGORY_VALUES,
  CONDITION_OPTIONS,
  SORT_FIELDS,
  STATUS_META,
  getCoverByCategory
} from '@/constants/market'
import { getBearerUser, loadDb, publicUser, saveDb } from './db'

const success = (data) => [200, { code: 0, message: 'ok', data }]
const failure = (status, message) => [status, { code: status, message, data: null }]

function parseBody(data) {
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

function createToken(user) {
  return `mock-token-${user.id}-${Date.now()}`
}

function validateItemPayload(payload) {
  const title = String(payload.title || '').trim()
  const description = String(payload.description || '').trim()
  const price = Number(payload.price)
  const originalPrice = Number(payload.originalPrice)

  if (title.length < 2 || title.length > 30) return '物品名称需为 2-30 个字符'
  if (!CATEGORY_VALUES.includes(payload.category)) return '请选择有效的物品分类'
  if (!CONDITION_OPTIONS.includes(payload.condition)) return '请选择有效的成色'
  if (!Number.isFinite(price) || price <= 0) return '现价必须大于 0'
  if (!Number.isFinite(originalPrice) || originalPrice < 0) return '请填写正确的原价'
  if (originalPrice < price) return '原价不能低于现价'
  if (!STATUS_META[payload.status]) return '请选择有效的出售状态'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(payload.purchasedAt || ''))) {
    return '请选择正确的入手日期'
  }
  if (description.length < 10 || description.length > 300) {
    return '物品描述需为 10-300 个字符'
  }
  return ''
}

function normalizeItemPayload(payload) {
  return {
    title: String(payload.title || '').trim(),
    category: payload.category,
    price: Number(payload.price),
    originalPrice: Number(payload.originalPrice),
    condition: payload.condition,
    description: String(payload.description || '').trim(),
    purchasedAt: payload.purchasedAt,
    status: payload.status,
    cover: getCoverByCategory(payload.category)
  }
}

function getItemFromRequest(config, db) {
  const matched = /^\/items\/(\d+)$/.exec(config.url || '')
  if (!matched) return null
  return db.items.find((item) => Number(item.id) === Number(matched[1])) || null
}

export function setupMock() {
  const mock = new MockAdapter(request, {
    delayResponse: 320,
    onNoMatch: 'throwException'
  })

  /* ----------------------------- 认证 ----------------------------- */
  mock.onPost('/auth/login').reply((config) => {
    const body = parseBody(config.data)
    const username = String(body.username || '')
      .trim()
      .toLowerCase()
    const password = String(body.password || '')
    const db = loadDb()
    const user = db.users.find((item) => String(item.username).toLowerCase() === username)

    if (!user || user.password !== password) {
      return failure(400, '用户名或密码错误')
    }
    return success({ token: createToken(user), user: publicUser(user) })
  })

  mock.onPost('/auth/register').reply((config) => {
    const body = parseBody(config.data)
    const username = String(body.username || '').trim()
    const nickname = String(body.nickname || '').trim()
    const password = String(body.password || '')

    if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) {
      return failure(400, '用户名需为 3-16 位字母、数字或下划线')
    }
    if (nickname.length < 2 || nickname.length > 12) {
      return failure(400, '昵称需为 2-12 个字符')
    }
    if (password.length < 6 || password.length > 20) {
      return failure(400, '密码需为 6-20 位')
    }

    const db = loadDb()
    const exists = db.users.some(
      (user) => String(user.username).toLowerCase() === username.toLowerCase()
    )
    if (exists) return failure(400, '该用户名已被注册')

    const nextId = Math.max(0, ...db.users.map((user) => Number(user.id))) + 1
    const user = {
      id: nextId,
      username,
      password,
      nickname,
      avatar: AVATAR_OPTIONS[nextId % AVATAR_OPTIONS.length].url,
      bio: '这个同学很低调，还没有填写简介。',
      role: 'user'
    }
    db.users.push(user)
    saveDb(db)
    return success({ token: createToken(user), user: publicUser(user) })
  })

  mock.onPut('/auth/profile').reply((config) => {
    const db = loadDb()
    const user = getBearerUser(config, db)
    if (!user) return failure(401, '登录状态已失效，请重新登录')

    const body = parseBody(config.data)
    const nickname = String(body.nickname || '').trim()
    const bio = String(body.bio || '').trim()

    if (nickname.length < 2 || nickname.length > 12) {
      return failure(400, '昵称需为 2-12 个字符')
    }
    if (bio.length > 60) return failure(400, '个人简介不能超过 60 个字符')
    if (typeof body.avatar !== 'string' || !body.avatar) {
      return failure(400, '请选择一个头像')
    }

    Object.assign(user, { nickname, bio, avatar: body.avatar })
    saveDb(db)
    return success(publicUser(user))
  })

  /* ----------------------------- 统计 ----------------------------- */
  mock.onGet('/dashboard/stats').reply((config) => {
    const db = loadDb()
    if (!getBearerUser(config, db)) return failure(401, '登录状态已失效，请重新登录')

    const items = db.items
    const onSale = items.filter((item) => item.status === 'on_sale').length
    const sold = items.filter((item) => item.status === 'sold').length
    const totalValue = items.reduce((sum, item) => sum + Number(item.price || 0), 0)
    const categoryStats = CATEGORY_VALUES.map((category) => ({
      name: category,
      value: items.filter((item) => item.category === category).length
    })).filter((item) => item.value > 0)
    const recent = [...items]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4)

    return success({
      total: items.length,
      onSale,
      sold,
      totalValue,
      categoryStats,
      recent
    })
  })

  /* ----------------------------- 闲置物品 ----------------------------- */
  mock.onGet('/items').reply((config) => {
    const db = loadDb()
    if (!getBearerUser(config, db)) return failure(401, '登录状态已失效，请重新登录')

    const params = config.params || {}
    const keyword = String(params.keyword || '')
      .trim()
      .toLowerCase()
    const category = params.category || ''
    const status = params.status || ''

    let list = [...db.items]
    if (keyword) {
      list = list.filter((item) =>
        [item.title, item.description, item.seller].some((field) =>
          String(field || '')
            .toLowerCase()
            .includes(keyword)
        )
      )
    }
    if (category) list = list.filter((item) => item.category === category)
    if (status) list = list.filter((item) => item.status === status)

    const sortBy = SORT_FIELDS.includes(params.sortBy) ? params.sortBy : 'createdAt'
    const order = params.order === 'asc' ? 1 : -1
    list.sort((a, b) => {
      const left = sortBy === 'createdAt' ? new Date(a[sortBy]).getTime() : Number(a[sortBy])
      const right = sortBy === 'createdAt' ? new Date(b[sortBy]).getTime() : Number(b[sortBy])
      return (left - right) * order
    })

    const total = list.length
    const page = Math.max(1, Number(params.page) || 1)
    const pageSize = Math.max(1, Number(params.pageSize) || 8)
    const start = (page - 1) * pageSize

    return success({
      list: list.slice(start, start + pageSize),
      total,
      page,
      pageSize
    })
  })

  mock.onPost('/items/batch').reply((config) => {
    const db = loadDb()
    if (!getBearerUser(config, db)) return failure(401, '登录状态已失效，请重新登录')

    const body = parseBody(config.data)
    const ids = Array.isArray(body.ids) ? body.ids.map(Number) : []
    const items = ids.map((id) => db.items.find((item) => Number(item.id) === id)).filter(Boolean)

    return success(items)
  })

  mock.onGet(/^\/items\/\d+$/).reply((config) => {
    const db = loadDb()
    if (!getBearerUser(config, db)) return failure(401, '登录状态已失效，请重新登录')

    const item = getItemFromRequest(config, db)
    if (!item) return failure(404, '物品不存在或已被删除')
    return success(item)
  })

  mock.onPost('/items').reply((config) => {
    const db = loadDb()
    const user = getBearerUser(config, db)
    if (!user) return failure(401, '登录状态已失效，请重新登录')

    const body = parseBody(config.data)
    const error = validateItemPayload(body)
    if (error) return failure(400, error)

    const nextId = Math.max(1000, ...db.items.map((item) => Number(item.id))) + 1
    const item = {
      id: nextId,
      ...normalizeItemPayload(body),
      seller: user.nickname,
      sellerId: user.id,
      sellerAvatar: user.avatar,
      views: 0,
      createdAt: new Date().toISOString()
    }
    db.items.push(item)
    saveDb(db)
    return success(item)
  })

  mock.onPut(/^\/items\/\d+$/).reply((config) => {
    const db = loadDb()
    if (!getBearerUser(config, db)) return failure(401, '登录状态已失效，请重新登录')

    const item = getItemFromRequest(config, db)
    if (!item) return failure(404, '物品不存在或已被删除')

    const body = parseBody(config.data)
    const error = validateItemPayload(body)
    if (error) return failure(400, error)

    Object.assign(item, normalizeItemPayload(body))
    saveDb(db)
    return success(item)
  })

  mock.onDelete(/^\/items\/\d+$/).reply((config) => {
    const db = loadDb()
    if (!getBearerUser(config, db)) return failure(401, '登录状态已失效，请重新登录')

    const item = getItemFromRequest(config, db)
    if (!item) return failure(404, '物品不存在或已被删除')

    db.items = db.items.filter((current) => Number(current.id) !== Number(item.id))
    saveDb(db)
    return success({ id: item.id })
  })

  return mock
}
