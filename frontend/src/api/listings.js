import { api } from './client'

const BASE_URL = import.meta.env.VITE_API_URL

// False until VITE_API_URL is set, for example on a site with no backend yet
export const isApiConfigured = Boolean(BASE_URL)

// Get listings, newest first.
// Filters: search, category, hall, minPrice, maxPrice, status
export async function getListings(filters = {}) {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })

  const query = params.toString()
  return api(query ? `/listings?${query}` : '/listings')
}

// The API returns photo paths like "/uploads/photo.jpg".
// Turn them into full addresses on the backend.
export function getPhotoUrl(path) {
  if (!path || !BASE_URL) return null
  return new URL(path, new URL(BASE_URL, window.location.href)).href
}
