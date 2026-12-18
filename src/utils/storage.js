export const TOKEN_KEY = 'campus-market-token'
export const PROFILE_KEY = 'campus-market-profile'

export function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    if(!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export function readText(key, fallback = '') {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

export function writeText(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {}
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key)
  } catch{}
}

export function clearAuthStorage() {
  removeStorage(TOKEN_KEY)
  removeStorage(PROFILE_KEY)
}

export function getToken() {
  return readText(TOKEN_KEY, '')
}

export function getProfile() {
  return readJSON(PROFILE_KEY, null)
}