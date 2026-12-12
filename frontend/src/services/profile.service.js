/**
 * Profile API boundary.
 * Implemented endpoints (authenticated, cookie-based session):
 * - PATCH /api/auth/profile      body: { name?, email? }
 * - PATCH /api/auth/profile/photo multipart/form-data field: "profileImage"
 *
 * These wrappers exist for clarity; the app currently calls them via
 * services/auth.service.js.
 */
import api from './api'
import { normalizeUser } from '../utils/user'

export const profileContract = {
  updateProfile: {
    method: 'PATCH',
    path: '/auth/profile',
    body: { name: 'string (optional)', email: 'string (optional)' },
  },
  uploadProfileImage: {
    method: 'PATCH',
    path: '/auth/profile/photo',
    body: 'multipart/form-data (field: profileImage)',
  },
}

export async function updateProfile(payload, { signal } = {}) {
  const response = await api.patch('/auth/profile', payload, { signal })
  return normalizeUser(response.data?.data?.user)
}

export async function uploadProfileImage(file, { signal } = {}) {
  const formData = new FormData()
  formData.append('profileImage', file)
  const response = await api.patch('/auth/profile/photo', formData, { signal })
  return normalizeUser(response.data?.data?.user)
}
