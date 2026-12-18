import request from './request'

export function loginApi(data) {
  return request.post('/auth/login', data, { silentError: true })
}

export function registerApi(data) {
  return request.post('/auth/register', data, { silentError: true })
}

export function updateProfileApi(data) {
  return request.put('/auth/profile', data)
}
