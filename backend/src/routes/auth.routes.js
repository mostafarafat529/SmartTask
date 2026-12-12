import { Router } from 'express'
import { login, me, register, updateProfile, updateProfilePhoto } from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { uploadProfilePhoto } from '../middleware/upload.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/auth.validator.js'

const router = Router()

router.post('/register', validate(registerSchema), register)
router.post('/login', validate(loginSchema), login)
router.get('/me', authenticate, me)
router.patch('/profile', authenticate, validate(updateProfileSchema), updateProfile)
router.patch('/profile/photo', authenticate, uploadProfilePhoto, updateProfilePhoto)

export default router
