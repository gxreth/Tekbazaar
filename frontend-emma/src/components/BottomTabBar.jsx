import { NavLink } from 'react-router-dom'
import { House, LayoutGrid, CirclePlus, ShoppingCart, User } from 'lucide-react'
import './BottomTabBar.css'

const TABS = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/browse', label: 'Browse', icon: LayoutGrid },
  { to: '/sell', label: 'Sell', icon: CirclePlus },
  { to: '/cart', label: 'Cart', icon: ShoppingCart },
  { to: '/account', label: 'Account', icon: User },
]

export default function BottomTabBar() {
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="tabbar__link">
          <Icon size={22} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}