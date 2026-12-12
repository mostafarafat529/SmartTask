import { Router } from 'express'
import authRoutes from './auth.routes.js'
import taskRoutes from './task.routes.js'
import analyticsRoutes from './analytics.routes.js'
import aiRoutes from './ai.routes.js'

const router = Router()

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'SmartTask AI Backend is Running Successfully!',
    environment: process.env.NODE_ENV || 'development',
  })
})

router.use('/auth', authRoutes)
router.use('/tasks', taskRoutes)
router.use('/analytics', analyticsRoutes)
router.use('/ai', aiRoutes)

export default router
