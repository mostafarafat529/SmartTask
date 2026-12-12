import { Router } from 'express'
import { generateTasks } from '../controllers/ai.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { generateTasksSchema } from '../validators/ai.validator.js'

const router = Router()

// AI endpoints require an authenticated user.
router.use(authenticate)

router.post('/generate-tasks', validate(generateTasksSchema), generateTasks)

export default router
