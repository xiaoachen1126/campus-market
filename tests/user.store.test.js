import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { loginApi, registerApi, updateProfileApi } from '@/api/auth'
import { useUserStore } from '@/stores/user'
import { PROFILE_KEY, TOKEN_KEY } from '@/utils/storage'

vi.mock('@/api/auth', () => ({
  loginApi: vi.fn(),
  registerApi: vi.fn(),
  updateProfileApi: vi.fn()
}))

const demoUser = {
  id: 1,
  username: 'demo',
  nickname: '林小满',
  avatar: '/avatars/avatar-1.svg',
  bio: '大二学生',
  role: 'user'
}

describe('user store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('登录成功后写入 token 与用户信息，并同步到 localStorage', async () => {
    loginApi.mockResolvedValue({ token: 'mock-token-1', user: demoUser })
    const store = useUserStore()

    await store.login({ username: 'demo', password: '123456' })

    expect(store.isLoggedIn).toBe(true)
    expect(store.displayName).toBe('林小满')
    expect(localStorage.getItem(TOKEN_KEY)).toBe('mock-token-1')
    expect(JSON.parse(localStorage.getItem(PROFILE_KEY))).toEqual(demoUser)
  })

  it('退出登录会清空 token、profile 和本地认证缓存', async () => {
    loginApi.mockResolvedValue({ token: 'mock-token-1', user: demoUser })
    const store = useUserStore()
    await store.login({ username: 'demo', password: '123456' })

    store.logout()

    expect(store.isLoggedIn).toBe(false)
    expect(store.profile).toBeNull()
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(localStorage.getItem(PROFILE_KEY)).toBeNull()
  })

  it('注册接口返回的会话会直接完成登录', async () => {
    registerApi.mockResolvedValue({
      token: 'mock-token-2',
      user: { ...demoUser, id: 2, nickname: '新同学' }
    })
    const store = useUserStore()

    const user = await store.register({
      username: 'newbie',
      nickname: '新同学',
      password: '123456'
    })

    expect(user.nickname).toBe('新同学')
    expect(store.isLoggedIn).toBe(true)
    expect(store.displayName).toBe('新同学')
  })

  it('修改资料后同步更新内存与持久化数据', async () => {
    loginApi.mockResolvedValue({ token: 'mock-token-1', user: demoUser })
    const store = useUserStore()
    await store.login({ username: 'demo', password: '123456' })
    const updated = { ...demoUser, nickname: '林小满同学', avatar: '/avatars/avatar-2.svg' }
    updateProfileApi.mockResolvedValue(updated)

    await store.updateProfile({
      nickname: updated.nickname,
      avatar: updated.avatar,
      bio: updated.bio
    })

    expect(store.profile).toEqual(updated)
    expect(JSON.parse(localStorage.getItem(PROFILE_KEY)).nickname).toBe('林小满同学')
  })

  it('刷新后可以从 localStorage 恢复登录状态', () => {
    localStorage.setItem(TOKEN_KEY, 'mock-token-1')
    localStorage.setItem(PROFILE_KEY, JSON.stringify(demoUser))

    setActivePinia(createPinia())
    const store = useUserStore()

    expect(store.isLoggedIn).toBe(true)
    expect(store.profile.nickname).toBe('林小满')
  })
})
