import { NavLink } from 'react-router-dom'
import { House, LogIn, UserPlus } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { getMainLinks } from '../utils/links'
import './BottomTabBar.css'

// Main links within thumb reach on phones. The header menu has the rest.
function BottomTabBar() {
  const { user, isAuthenticated } = useAuth()

  const tabs = [
    { to: '/', label: 'Home', icon: House },
    ...getMainLinks(isAuthenticated ? user : null),
  ]

  if (!isAuthenticated) {
    tabs.push(
      { to: '/login', label: 'Login', icon: LogIn },
      { to: '/signup', label: 'Sign Up', icon: UserPlus }
    )
  }

  return (
    <nav className="tabbar" aria-label="Quick links">
      {tabs.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className="tabbar__link">
          <Icon size={22} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export default BottomTabBar
