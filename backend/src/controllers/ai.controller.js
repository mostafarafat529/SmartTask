import * as aiService from '../services/ai.service.js'

export async function generateTasks(req, res, next) {
  try {
    // req.user is attached by the auth middleware; userId is never taken from the client.
    const tasks = await aiService.generateTasks(req.body.prompt)

    res.status(200).json({
      success: true,
      message: 'Tasks generated successfully',
      data: { tasks },
    })
  } catch (error) {
    next(error)
  }
}
