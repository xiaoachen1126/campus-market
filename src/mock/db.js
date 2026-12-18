import { createSeedDatabase } from './seed'

const DB_KEY = 'campus-market-db-v1'

export function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.items)) {
        return parsed
      }
    }
  } catch {
    // 本地数据损坏时退到初始数据
  }
  const seeded = createSeedDatabase()
  saveDb(seeded)
  return seeded
}

export function saveDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

export function publicUser(user) {
  if (!user) return null
  const { password, ...safeUser } = user
  return safeUser
}

function readAuthorizationHeader(config) {
  const headers = config?.headers || {}
  if (typeof headers.get === 'function') {
    return headers.get('Authorization') || headers.get('authorization') || ''
  }
  return headers.Authorization || headers.authorization || ''
}

export function getBearerUser(config, db) {
  const authorization = String(readAuthorizationHeader(config))
  const token = authorization.replace(/^Bearer\s+/i, '').trim()
  const matched = /^mock-token-(\d+)-(\d+)$/.exec(token)
  if (!matched) return null
  return db.users.find((user) => Number(user.id) === Number(matched[1])) || null
}
