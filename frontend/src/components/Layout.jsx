import { useEffect } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import BottomTabBar from './BottomTabBar'
import Header from './Header'

const CURRENT_YEAR = new Date().getFullYear()

function Layout() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  // Open each new page at the top. Back and Forward keep their scroll position.
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navigationType])

  return (
    <div className="app-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className="main-content" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>© {CURRENT_YEAR} TekBazaar. All rights reserved.</p>
      </footer>

      <BottomTabBar />
    </div>
  )
}

export default Layout
