export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

export function extractApiError(err, fallback = 'Something went wrong. Please try again.') {
  if (!err?.response) {
    return 'Network error. Please check your connection and try again.'
  }
  return err.response.data?.error || fallback
}
