import * as authService from '../services/auth.service.js'
import { getTokenMaxAge } from '../utils/token.js'

export async function register(req, res, next) {
  try {
    const user = await authService.register(req.body)

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user },
    })
  } catch (error) {
    next(error)
  }
}

export async function me(req, res) {
  res.status(200).json({
    success: true,
    message: 'User fetched successfully',
    data: { user: req.user }
  })
}

export async function login(req, res, next) {
  try {
    const { user, token } = await authService.login(req.body)

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: getTokenMaxAge(),
    })

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user },
    })
  } catch (error) {
    next(error)
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await authService.updateProfile(req.user._id, req.body)

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    })
  } catch (error) {
    next(error)
  }
}

export async function updateProfilePhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Profile image is required',
        data: {},
      })
    }
    const user = await authService.updateProfilePhoto(req.user._id, req.file)

    res.status(200).json({
      success: true,
      message: 'Profile photo updated successfully',
      data: { user },
    })
  } catch (error) {
    next(error)
  }
}
