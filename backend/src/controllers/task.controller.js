import * as taskService from '../services/task.service.js'

export async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.user._id, req.body)

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task },
    })
  } catch (error) {
    next(error)
  }
}

export async function getTasks(req, res, next) {
  try {
    const tasks = await taskService.getTasks(req.user._id, req.query)

    res.status(200).json({
      success: true,
      message: 'Tasks fetched successfully',
      data: { tasks },
    })
  } catch (error) {
    next(error)
  }
}

export async function getTask(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.user._id, req.params.id)

    res.status(200).json({
      success: true,
      message: 'Task fetched successfully',
      data: { task },
    })
  } catch (error) {
    next(error)
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask(req.user._id, req.params.id, req.body)

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: { task },
    })
  } catch (error) {
    next(error)
  }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await taskService.deleteTask(req.user._id, req.params.id)

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { task },
    })
  } catch (error) {
    next(error)
  }
}

export async function completeTask(req, res, next) {
  try {
    const task = await taskService.completeTask(req.user._id, req.params.id)

    res.status(200).json({
      success: true,
      message: 'Task completed successfully',
      data: { task },
    })
  } catch (error) {
    next(error)
  }
}
