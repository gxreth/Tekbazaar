const BASE_URL = import.meta.env.VITE_API_URL

export async function api(path, options = {}) {
  if (!BASE_URL) {
    throw new Error('API URL is not configured')
  }

  const token = localStorage.getItem('token')
  const isFormData = options.body instanceof FormData

  const headers = {
    ...(token && {
      Authorization: `Bearer ${token}`,
    }),

    ...(!isFormData && options.body && {
      'Content-Type': 'application/json',
    }),

    ...options.headers,
  }

  let response

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new Error(
      'Unable to connect to the server. Please try again later.'
    )
  }

  // Handle expired or invalid authentication tokens.
  // Do not log the user out for incorrect login credentials.
  if (
    response.status === 401 &&
    token &&
    path !== '/auth/login'
  ) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.dispatchEvent(new Event('auth:logout'))
  }

  if (response.status === 204) {
    return null
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
  if (response.status === 401) {
    window.dispatchEvent(new Event('auth:logout'))
  }

  throw new Error(
    data.error ||
    data.message ||
    `Request failed with status ${response.status}`
  )
}

  return data
}