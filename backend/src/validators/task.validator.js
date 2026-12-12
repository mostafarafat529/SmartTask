import Joi from 'joi'

const priorities = ['low', 'medium', 'high']
const statuses = ['pending', 'in-progress', 'completed']

export const createTaskSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().allow('').max(500),
  priority: Joi.string().valid(...priorities),
  status: Joi.string().valid(...statuses),
  dueDate: Joi.date().allow(null),
  estimatedMinutes: Joi.number().min(1),
})

export const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100),
  description: Joi.string().allow('').max(500),
  priority: Joi.string().valid(...priorities),
  status: Joi.string().valid(...statuses),
  dueDate: Joi.date().allow(null),
  estimatedMinutes: Joi.number().min(1),
})
  .min(1)
  .unknown(false)
