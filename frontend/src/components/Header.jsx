import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Search, Store, X } from 'lucide-react'
import { CATEGORIES } from '../constants/categories'
import { useAuth } from '../context/useAuth'
import { getMainLinks, getSellLink } from '../utils/links'
import './Header.css'

function Header() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  const currentUser = isAuthenticated ? user : null
  const sellLink = getSellLink(currentUser)

  // Let people close the phone menu with the Escape key
  useEffect(() => {
    if (!menuOpen) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleLogout() {
    logout()
    closeMenu()
    navigate('/login')
  }

  // The Browse page reads its filters from the address,
  // for example /browse?search=rice&category=Food
  function handleSearch(event) {
    event.preventDefault()

    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (category) params.set('category', category)

    const query = params.toString()
    closeMenu()
    navigate(query ? `/browse?${query}` : '/browse')
  }

  return (
    <header className="site-header">
      <div className="site-header__strip">
        <div className="container site-header__strip-inner">
          <span>Buy and sell safely on KNUST campus</span>
          {sellLink && <Link to={sellLink.to}>{sellLink.label}</Link>}
        </div>
      </div>

      <div className="container site-header__main">
        <Link to="/" className="site-header__logo" onClick={closeMenu}>
          <Store size={24} aria-hidden="true" />
          TekBazaar
        </Link>

        <button
          type="button"
          className="site-header__toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((previous) => !previous)}
        >
          {menuOpen ? (
            <X size={24} aria-hidden="true" />
          ) : (
            <Menu size={24} aria-hidden="true" />
          )}
        </button>

        <form className="site-header__search" role="search" onSubmit={handleSearch}>
          <label className="visually-hidden" htmlFor="header-category">
            Category
          </label>
          <select
            id="header-category"
            className="site-header__category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map(({ name }) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <label className="visually-hidden" htmlFor="header-search">
            Search TekBazaar
          </label>
          <input
            id="header-search"
            className="site-header__input"
            type="search"
            placeholder="Search food, clothes, printing..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <button type="submit" className="site-header__search-button" aria-label="Search">
            <Search size={20} aria-hidden="true" />
          </button>
        </form>

        <nav
          id="primary-navigation"
          className={`site-nav ${menuOpen ? 'site-nav--open' : ''}`}
          aria-label="Main"
        >
          {getMainLinks(currentUser).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className="site-nav__link" onClick={closeMenu}>
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}

          {sellLink && (
            <Link
              to={sellLink.to}
              className="site-nav__link site-nav__link--phone-only"
              onClick={closeMenu}
            >
              <sellLink.icon size={20} aria-hidden="true" />
              {sellLink.label}
            </Link>
          )}

          {currentUser ? (
            <button type="button" className="site-nav__link" onClick={handleLogout}>
              <LogOut size={20} aria-hidden="true" />
              Logout
            </button>
          ) : (
            <>
              <NavLink to="/login" className="site-nav__link" onClick={closeMenu}>
                Login
              </NavLink>
              <NavLink
                to="/signup"
                className="site-nav__link site-nav__link--signup"
                onClick={closeMenu}
              >
                Sign Up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header
