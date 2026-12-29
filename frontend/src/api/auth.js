import { api } from './client'

// Register a new buyer or seller
export async function signupUser(userData) {
  return api('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  })
}

// Log in an existing user
export async function loginUser(credentials) {
  return api('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}