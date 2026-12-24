import { useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Layout() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    setMenuOpen(false)
    navigate('/login')
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="app-layout">
      <header className="site-header">
        <nav className="navbar">
          <Link to="/" className="brand" onClick={closeMenu}>
            TekBazaar
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((previous) => !previous)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>

          <div
            id="primary-navigation"
            className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}
          >
            <Link to="/" onClick={closeMenu}>Browse</Link>

            {isAuthenticated && user.role === 'buyer' && (
              <>
                <Link to="/saved" onClick={closeMenu}>Saved</Link>
                <Link to="/cart" onClick={closeMenu}>Cart</Link>
              </>
            )}

            {isAuthenticated &&
              user.role === 'seller' &&
              user.status === 'active' && (
                <Link to="/dashboard" onClick={closeMenu}>
                  Dashboard
                </Link>
              )}

            {isAuthenticated && user.role === 'admin' && (
              <Link to="/admin" onClick={closeMenu}>Admin</Link>
            )}

            {!isAuthenticated && (
              <>
                <Link to="/login" onClick={closeMenu}>Login</Link>
                <Link to="/signup" onClick={closeMenu}>Sign Up</Link>
              </>
            )}

            {isAuthenticated && (
              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            )}
          </div>
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>©️ 2026 TekBazaar. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default Layout