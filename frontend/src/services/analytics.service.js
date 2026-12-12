import api from './api'

function normalizePriorityDistribution(tasksByPriority = []) {
  return tasksByPriority.map((item) => ({
    // Keep backend fields, but also provide label for existing chart components.
    ...item,
    label: item.label || item.priority || item.name || '',
    count: Number(item.count ?? item.value) || 0,
  }))
}

function normalizeAnalyticsData(data) {
  if (!data || typeof data !== 'object') return null

  const overview = data.overview || {}

  return {
    ...data,
    // Backend source of truth.
    overview,
    tasksByStatus: Array.isArray(data.tasksByStatus) ? data.tasksByStatus : [],
    tasksByPriority: Array.isArray(data.tasksByPriority) ? data.tasksByPriority : [],
    recentTasks: Array.isArray(data.recentTasks) ? data.recentTasks : [],
    // Backward-compatible aliases for existing Dashboard consumers.
    summary: data.summary || overview,
    priorityDistribution:
      data.priorityDistribution || normalizePriorityDistribution(data.tasksByPriority || []),
    weeklyActivity: Array.isArray(data.weeklyActivity) ? data.weeklyActivity : [],
    timeStats: data.timeStats || null,
  }
}

export async function getOverview({ signal } = {}) {
  const response = await api.get('/analytics/overview', { signal })
  return normalizeAnalyticsData(response.data?.data ?? null)
}
