import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ role }) {
  const { user, isAuthenticated } = useAuth()

  // Redirect unauthenticated users to login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  // Restrict access to users with the required role
  if (role && user.role !== role) {
    return <Navigate to="/" replace />
  }

  // Prevent pending or suspended sellers from accessing the dashboard
  if (
    user.role === 'seller' &&
    user.status !== 'active' &&
    role === 'seller'
  ) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute