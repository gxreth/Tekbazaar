import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import BottomTabBar from './BottomTabBar.jsx'
import './Layout.css'

export default function Layout() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content">
        <Outlet />
      </main>
      <BottomTabBar />
    </>
  )
}