import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { generateToken } from '../utils/token.js'
import { deleteProfileImage, uploadProfileImage } from './cloudinary.service.js'

const SALT_ROUNDS = 10

const normalizeEmail = (email) => email.trim().toLowerCase()

const toSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  profileImage: {
    url: user.profileImage?.url || '',
    publicId: user.profileImage?.publicId || '',
  },
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
})

const conflict = (message) => Object.assign(new Error(message), { status: 409 })
const invalidCredentials = () =>
  Object.assign(new Error('Invalid email or password'), { status: 401 })
const badRequest = (message) => Object.assign(new Error(message), { status: 400 })
const notFound = (message) => Object.assign(new Error(message), { status: 404 })


export async function register({ name, email, password }) {
  const normalizedEmail = normalizeEmail(email)
  const existingUser = await User.findOne({ email: normalizedEmail }).lean()
  if (existingUser) {
    throw conflict('Email is already registered')
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
  })
  return toSafeUser(user)
}


export async function login({ email, password }) {
  const normalizedEmail = normalizeEmail(email)
  const user = await User.findOne({ email: normalizedEmail })
  if (!user) {
    throw invalidCredentials()
  }
  const isPasswordValid = await bcrypt.compare(password, user.password)
  if (!isPasswordValid) {
    throw invalidCredentials()
  }
  const token = generateToken(user._id)
  return { user: toSafeUser(user), token }
}


export async function updateProfile(userId, { name, email }) {
  const updates = {}
  if (typeof name === 'string') {
    updates.name = name.trim()
  }
  if (typeof email === 'string') {
    const normalizedEmail = normalizeEmail(email)
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    }).lean()

    if (existingUser) {
      throw conflict('Email is already registered')
    }
    updates.email = normalizedEmail
  }

  if (Object.keys(updates).length === 0) {
    throw badRequest('At least one profile field is required')
  }
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { returnDocument: 'after', runValidators: true },
  ).select('name email profileImage createdAt updatedAt')
  if (!user) {
    throw notFound('User not found')
  }
  return toSafeUser(user)
}


export async function updateProfilePhoto(userId, file) {
  if (!file?.buffer) {
    throw badRequest('Profile image is required')
  }

  const existingUser = await User.findById(userId)
    .select('profileImage')
    .lean()

  if (!existingUser) {
    throw notFound('User not found')
  }
  const uploadedImage = await uploadProfileImage(file.buffer)

  let updatedUser

  try {
    updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          profileImage: {
            url: uploadedImage.secure_url,
            publicId: uploadedImage.public_id,
          },
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).select('name email profileImage createdAt updatedAt')
  } catch (error) {
    try {
      await deleteProfileImage(uploadedImage.public_id)
    } catch (cleanupError) {
      console.error('[profile-photo] Failed to clean up uploaded image:', cleanupError.message)
    }

    throw error
  }

  if (!updatedUser) {
    try {
      await deleteProfileImage(uploadedImage.public_id)
    } catch (cleanupError) {
      console.error('[profile-photo] Failed to clean up uploaded image:', cleanupError.message)
    }

    throw notFound('User not found')
  }
  const oldPublicId = existingUser.profileImage?.publicId
  const newPublicId = uploadedImage.public_id

  if (oldPublicId && oldPublicId !== newPublicId) {
    try {
      await deleteProfileImage(oldPublicId)
    } catch (cleanupError) {
      // The new image is already saved; log orphan cleanup failure without failing the request.
      console.error('[profile-photo] Failed to delete previous image:', cleanupError.message)
    }
  }

  return toSafeUser(updatedUser)
}
