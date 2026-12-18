import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { loginApi, registerApi, updateProfileApi } from '@/api/auth'
import {
  PROFILE_KEY,
  TOKEN_KEY,
  clearAuthStorage,
  readJSON,
  readText,
  writeJSON,
  writeText
} from '@/utils/storage'

export const useUserStore = defineStore('user', () => {
  const token = ref(readText(TOKEN_KEY, ''))
  const profile = ref(readJSON(PROFILE_KEY, null))

  const isLoggedIn = computed(() => Boolean(token.value))
  const displayName = computed(() => profile.value?.nickname || '同学')
  const isAdmin = computed(() => profile.value?.role === 'admin')

  function setSession(session) {
    token.value = session.token
    profile.value = session.user
    writeText(TOKEN_KEY, session.token)
    writeJSON(PROFILE_KEY, session.user)
  }

  async function login(payload) {
    const session = await loginApi(payload)
    setSession(session)
    return session.user
  }

  async function register(payload) {
    const session = await registerApi(payload)
    setSession(session)
    return session.user
  }

  async function updateProfile(payload) {
    const user = await updateProfileApi(payload)
    profile.value = user
    writeJSON(PROFILE_KEY, user)
    return user
  }

  function logout() {
    token.value = ''
    profile.value = null
    clearAuthStorage()
  }

  return {
    token,
    profile,
    isLoggedIn,
    displayName,
    isAdmin,
    login,
    register,
    updateProfile,
    logout
  }
})
