import Joi from 'joi'

const MAX_PROMPT_LENGTH = 1000

export const generateTasksSchema = Joi.object({
  prompt: Joi.string().trim().min(1).max(MAX_PROMPT_LENGTH).required().messages({
    'string.base': 'Prompt must be a string',
    'string.empty': 'Prompt is required',
    'string.min': 'Prompt is required',
    'string.max': `Prompt must be at most ${MAX_PROMPT_LENGTH} characters`,
    'any.required': 'Prompt is required',
  }),
})
