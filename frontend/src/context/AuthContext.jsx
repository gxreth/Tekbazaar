import { useState, useEffect } from 'react'

import {
  loginUser,
  signupUser,
} from '../api/auth'

import AuthContext from './AuthContextValue'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem('token')
  )

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      localStorage.removeItem('user')
      return null
    }
  })

  const [loading, setLoading] = useState(false)

  // Listen for expired authentication sessions
  useEffect(() => {
    function handleSessionExpired() {
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      setToken(null)
      setUser(null)
    }

    window.addEventListener('auth:logout', handleSessionExpired)

    return () => {
      window.removeEventListener('auth:logout', handleSessionExpired)
    }
  }, [])

  // Save the authenticated session
  function saveSession(data) {
    if (!data?.token || !data?.user) {
      throw new Error('Invalid authentication response')
    }

    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))

    setToken(data.token)
    setUser(data.user)
  }

  // Login
  async function login(email, password) {
    setLoading(true)

    try {
      const data = await loginUser({ email, password })
      saveSession(data)
      return data.user
    } finally {
      setLoading(false)
    }
  }

  // Signup
  async function signup(name, email, password, role) {
    setLoading(true)

    try {
      const data = await signupUser({
        name,
        email,
        password,
        role,
      })

      saveSession(data)
      return data.user
    } finally {
      setLoading(false)
    }
  }

  // Logout
  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setToken(null)
    setUser(null)
  }

  const value = {
    user,
    token,
    login,
    signup,
    logout,
    loading,
    isAuthenticated: Boolean(token && user),
    role: user?.role || null,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}