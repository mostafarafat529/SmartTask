import mongoose from 'mongoose'
import Task from '../models/Task.js'

const notFound = () => Object.assign(new Error('Task not found'), { status: 404 })

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function createTask(userId, data) {
 const task = await Task.create({ ...data, userId })

  await task.populate('userId')

return task
}

export async function getTasks(userId, { status, priority, search } = {}) {
  const query = { userId }

  if (status) {
    query.status = status
  }

  if (priority) {
    query.priority = priority
  }

  if (search && search.trim()) {
    const term = escapeRegex(search.trim())
    query.$or = [
      { title: { $regex: term, $options: 'i' } },
      { description: { $regex: term, $options: 'i' } },
    ]
  }

  return Task.find(query).sort({ createdAt: -1 }).lean()
}

export async function getTaskById(userId, taskId) {
  if (!mongoose.isValidObjectId(taskId)) {
    throw notFound()
  }

  const task = await Task.findOne({ _id: taskId, userId }).lean()

  if (!task) {
    throw notFound()
  }

  return task
}

export async function updateTask(userId, taskId, data) {
  if (!mongoose.isValidObjectId(taskId)) {
    throw notFound()
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, userId },
    { $set: data },
    { returnDocument: 'after', runValidators: true },
  ).lean()

  if (!task) {
    throw notFound()
  }

  return task
}

export async function deleteTask(userId, taskId) {
  if (!mongoose.isValidObjectId(taskId)) {
    throw notFound()
  }

  const task = await Task.findOneAndDelete({ _id: taskId, userId }).lean()

  if (!task) {
    throw notFound()
  }

  return task
}

export async function completeTask(userId, taskId) {
  if (!mongoose.isValidObjectId(taskId)) {
    throw notFound()
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, userId },
    { $set: { status: 'completed' } },
    { returnDocument: 'after', runValidators: true },
  ).lean()

  if (!task) {
    throw notFound()
  }

  return task
}
