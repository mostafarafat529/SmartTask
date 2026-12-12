import api from './api'
import { normalizeUser } from '../utils/user'

export async function register(payload, { signal } = {}) {
  const response = await api.post('/auth/register', payload, { signal })
  return normalizeUser(response.data?.data?.user)
}

export async function login(payload, { signal } = {}) {
  const response = await api.post('/auth/login', payload, { signal })
  return normalizeUser(response.data?.data?.user)
}

export async function getCurrentUser({ signal } = {}) {
  const response = await api.get('/auth/me', { signal })
  return normalizeUser(response.data?.data?.user)
}

export async function updateProfile(payload, { signal } = {}) {
  const response = await api.patch('/auth/profile', payload, { signal })
  return normalizeUser(response.data?.data?.user)
}

export async function uploadProfilePhoto(file, { signal } = {}) {
  const formData = new FormData()
  formData.append('profileImage', file)

  const response = await api.patch('/auth/profile/photo', formData, { signal })

  return normalizeUser(response.data?.data?.user)
}
