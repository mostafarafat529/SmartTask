import mongoose from 'mongoose'
import Task from '../models/Task.js'

const TASK_STATUSES = ['pending', 'in-progress', 'completed']
const TASK_PRIORITIES = ['low', 'medium', 'high']

function toObjectId(userId) {
  // req.user._id comes from the auth middleware; cast to ObjectId so $match
  // compares using the correct BSON type.
  return new mongoose.Types.ObjectId(String(userId))
}

function roundToOneDecimal(value) {
  // Keeps completionRate as a clean number (e.g. 33.3, not a long float).
  return Math.round(value * 10) / 10
}

function normalizeGroupedCounts(rows, key, allowedValues) {
  // Aggregation only returns groups that exist. Fill missing groups with 0 so
  // the response always contains every predefined status/priority.
  const counts = new Map(rows.map((row) => [row._id, row.count]))

  return allowedValues.map((value) => ({
    [key]: value,
    count: counts.get(value) || 0,
  }))
}

export async function getOverview(userId) {
  const userObjectId = toObjectId(userId)

  const [statusRows, priorityRows, recentTasks] = await Promise.all([
    // $match: limit documents to the authenticated user's tasks only.
    // $group: bucket the matched tasks by status and count each bucket.
    // $sum: 1 adds one per document, producing the total per status.
    Task.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    // Same pattern for priority distribution.
    Task.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Task.find({ userId: userObjectId })
      .sort({ updatedAt: -1, createdAt: -1 })
      .select('_id title status priority createdAt updatedAt')
      .limit(5)
      .lean(),
  ])

  const tasksByStatus = normalizeGroupedCounts(statusRows, 'status', TASK_STATUSES)
  const tasksByPriority = normalizeGroupedCounts(priorityRows, 'priority', TASK_PRIORITIES)

  const countsByStatus = Object.fromEntries(
    tasksByStatus.map((item) => [item.status, item.count]),
  )

  const totalTasks = tasksByStatus.reduce((sum, item) => sum + item.count, 0)
  const completedTasks = countsByStatus.completed || 0
  const pendingTasks = countsByStatus.pending || 0
  const inProgressTasks = countsByStatus['in-progress'] || 0
  const completionRate =
    totalTasks === 0 ? 0 : roundToOneDecimal((completedTasks / totalTasks) * 100)

  return {
    overview: {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      completionRate,
    },
    tasksByStatus,
    tasksByPriority,
    recentTasks,
  }
}
