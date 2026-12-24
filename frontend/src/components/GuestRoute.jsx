import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function GuestRoute() {
  const { isAuthenticated, user } = useAuth()

  // Allow logged-out users to access Login and Signup
  if (!isAuthenticated || !user) {
    return <Outlet />
  }

  // Redirect administrators
  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  // Redirect sellers according to their account status
  if (user.role === 'seller') {
    if (user.status === 'active') {
      return <Navigate to="/dashboard" replace />
    }

    return <Navigate to="/" replace />
  }

  // Redirect buyers
  if (user.role === 'buyer') {
    return <Navigate to="/" replace />
  }

  // Fallback for unknown roles
  return <Navigate to="/" replace />
}

export default GuestRoute