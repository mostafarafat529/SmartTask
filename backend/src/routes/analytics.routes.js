import { Router } from 'express'
import { getAnalyticsOverview } from '../controllers/analytics.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'

const router = Router()

// All analytics endpoints require an authenticated user.
router.use(authenticate)

router.get('/overview', getAnalyticsOverview)

export default router
