export function getErrorMessage(
  error,
  fallbackMessage = 'Something went wrong. Please try again.',
) {
  const apiMessage = error?.response?.data?.message

  if (typeof apiMessage === 'string' && apiMessage.trim()) {
    return apiMessage
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message
  }

  return fallbackMessage
}
