import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { FiCamera, FiUser } from 'react-icons/fi'
import ErrorState from '../components/common/ErrorState'
import LoadingState from '../components/common/LoadingState'
import { useAuth } from '../context/AuthContext'
import * as authService from '../services/auth.service'
import { getErrorMessage } from '../utils/getErrorMessage'
import { getUserInitials } from '../utils/user'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(50, 'Name must be 50 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .email('Enter a valid email address.'),
})

const fieldClass =
  'mt-1.5 h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15'

function Profile() {
  const { user, authLoading, setSessionUser } = useAuth()
  const [previewUrl, setPreviewUrl] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const fileInputRef = useRef(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '', email: user?.email || '' },
  })

  useEffect(() => {
    if (user) {
      reset({ name: user.name, email: user.email })
    }
  }, [user, reset])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  if (authLoading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-white">
        <LoadingState label="Loading profile..." />
      </div>
    )
  }

  if (!user) {
    return (
      <ErrorState
        title="Profile unavailable"
        description="Your profile could not be loaded. Please sign in again."
      />
    )
  }

  const clearSelectedImage = () => {
    setSelectedImage(null)
    setPreviewUrl('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Please choose a JPEG, PNG, or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error('Profile images must be 5 MB or smaller.')
      event.target.value = ''
      return
    }

    const nextPreviewUrl = URL.createObjectURL(file)
    setSelectedImage(file)
    setPreviewUrl(nextPreviewUrl)
    setUploadingPhoto(true)

    try {
      const updatedUser = await authService.uploadProfilePhoto(file)
      setSessionUser(updatedUser)
      toast.success('Profile photo updated.')
      clearSelectedImage()
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to update profile photo.'))
    } finally {
      setUploadingPhoto(false)
      URL.revokeObjectURL(nextPreviewUrl)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleCancel = () => {
    reset({ name: user.name, email: user.email })
    clearSelectedImage()
  }

  const handleSave = async (values) => {
    if (!isDirty || saving || uploadingPhoto) return

    setSaving(true)

    try {
      const updatedUser = await authService.updateProfile({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
      })
      setSessionUser(updatedUser)
      reset({ name: updatedUser.name, email: updatedUser.email })
      toast.success('Profile updated.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to update profile.'))
    } finally {
      setSaving(false)
    }
  }

  const avatarUrl = previewUrl || user.avatarUrl
  const isBusy = saving || uploadingPhoto

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-[#0F172A]">Your Profile</h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Update your account details and profile photo.
        </p>

        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] text-lg font-bold text-[#2563EB]">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              getUserInitials(user)
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-semibold text-[#0F172A]">{user.name}</p>
            <p className="truncate text-sm text-[#64748B]">{user.email}</p>
            <label
              htmlFor="profile-image"
              className={`mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] ${
                isBusy ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
              }`}
            >
              <FiCamera className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              {uploadingPhoto ? 'Uploading...' : 'Choose image'}
            </label>
            <input
              ref={fileInputRef}
              id="profile-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              disabled={isBusy}
              className="sr-only"
            />
            <p className="mt-1.5 text-xs text-[#64748B]">
              {selectedImage ? `${selectedImage.name} (uploading)` : 'JPEG, PNG, or WEBP up to 5 MB.'}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-[#0F172A]">Account Details</h3>
        <p className="mt-1 text-xs text-[#64748B]">
          Update your name or email address.
        </p>

        <form noValidate onSubmit={handleSubmit(handleSave)} className="mt-5 space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-[#0F172A]">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              className={fieldClass}
              {...register('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-[#EF4444]">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-[#0F172A]">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              className={fieldClass}
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-xs text-[#EF4444]">{errors.email.message}</p>}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isBusy}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isDirty || isBusy}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#CBD5E1]"
            >
              <FiUser className="h-4 w-4" aria-hidden="true" />
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default Profile
