import axios from 'axios'
import { ElMessage } from 'element-plus'
import { clearAuthStorage, getToken } from '@/utils/storage'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000
})

request.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

request.interceptors.response.use(
  (response) => {
    const payload = response.data
    if (payload && typeof payload.code === 'number') {
      if (payload.code === 0) return payload.data
      const message = payload.message || '请求失败，请稍后重试'
      if (!response.config.silentError) ElMessage.error(message)
      return Promise.reject(new Error(message))
    }
    return payload
  },
  (error) => {
    const status = error.response?.status
    const message =
      error.response?.data?.message ||
      (status ? `请求失败(${status})` : '网络异常，请检查网络后重试')
    if (status === 401) {
      clearAuthStorage()
      if (!window.location.pathname.startsWith('/login')) {
        const redirect = `${window.location.pathname}${window.location.search}`
        window.location.assign(`/login?redirect=${encodeURIComponent(redirect)}`)
      }
    }
    if (!error.config?.silentError) ElMessage.error(message)
    return Promise.reject(new Error(message))
  }
)

export default request
