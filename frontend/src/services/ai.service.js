import api from './api'

export async function generateTasks(prompt) {
  const response = await api.post('/ai/generate-tasks', { prompt })
  return response.data?.data?.tasks ?? []
}
