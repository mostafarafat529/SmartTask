import { Router } from 'express'
import {completeTask,createTask,deleteTask,getTask,getTasks,updateTask}
 from '../controllers/task.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { createTaskSchema, updateTaskSchema } from '../validators/task.validator.js'

const router = Router()

router.use(authenticate)

router.post('/', validate(createTaskSchema), createTask)
router.get('/', getTasks)
router.get('/:id', getTask)
router.patch('/:id/complete', completeTask)
router.patch('/:id', validate(updateTaskSchema), updateTask)
router.delete('/:id', deleteTask)

export default router
