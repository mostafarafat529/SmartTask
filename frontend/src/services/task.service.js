import api from './api'

function buildTaskQuery({ status, priority, search } = {}) {
  const params = {}
  if (status && status !== 'all') {
    params.status = status
  }
  if (priority && priority !== 'all') {
    params.priority = priority
  }
  const term = typeof search === 'string' ? search.trim() : ''
  if (term) {
    params.search = term
  }
  return params
}


export async function getTasks(filters = {}, { signal } = {}) {
  const response = await api.get('/tasks', {
    params: buildTaskQuery(filters),
    signal,
  })

  return response.data?.data?.tasks ?? []
}

export async function getTask(id) {
  const response = await api.get(`/tasks/${id}`)

  return response.data?.data?.task
}

export async function createTask(payload) {
  const response = await api.post('/tasks', payload)

  return response.data?.data?.task
}

export async function updateTask(id, payload) {
  const response = await api.patch(`/tasks/${id}`, payload)

  return response.data?.data?.task
}

export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`)

  return response.data?.data?.task
}

export async function completeTask(id) {
  const response = await api.patch(`/tasks/${id}/complete`)

  return response.data?.data?.task
}
