import mongoose from 'mongoose'
import User from '../models/User.js'
import { verifyToken } from '../utils/token.js'

const unauthorized = (res, message) =>
  res.status(401).json({
    success: false,
    message,
    data: {},
  })

export async function authenticate(req, res, next) {
  const token = req.cookies?.token

  if (!token) {
    return unauthorized(res, 'Authentication required')
  }

  let decoded

  try {
    decoded = verifyToken(token)
  } catch (error) {
    // Configuration errors are server errors, not authentication failures.
    if (error.status === 500) {
      return next(error)
    }

    const message =
      error.name === 'TokenExpiredError'
        ? 'Authentication token has expired'
        : 'Invalid authentication token'

    return unauthorized(res, message)
  }

  const { userId } = decoded

  if (!userId || !mongoose.isValidObjectId(userId)) {
    return unauthorized(res, 'Invalid authentication token')
  }

  try {
    const user = await User.findById(userId)
      .select('name email profileImage createdAt updatedAt')
      .lean()

    if (!user) {
      return unauthorized(res, 'Authenticated user no longer exists')
    }

    req.user = user
    return next()
  } catch (error) {
    return next(error)
  }
}
