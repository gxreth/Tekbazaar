import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ShoppingCart, User, Store } from 'lucide-react'
import { getCategories } from '../services/catalog.js'
import './Header.css'

export default function Header({ cartCount = 0 }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const categories = getCategories()

  function handleSubmit(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (categoryId) params.set('category', categoryId)
    const search = params.toString()
    navigate(search ? `/browse?${search}` : '/browse')
  }

  return (
    <header className="site-header">
      <div className="site-header__strip">
        <div className="container site-header__strip-inner">
          <span>Buy and sell safely on KNUST campus</span>
          <nav aria-label="Top links">
            <Link to="/sell">Sell on TekBazaar</Link>
            <Link to="/pricing">Seller plans</Link>
            <Link to="/safety">Safety and help</Link>
          </nav>
        </div>
      </div>

      <div className="site-header__main">
        <div className="container site-header__main-inner">
          <Link to="/" className="site-header__logo" aria-label="TekBazaar home">
            <Store size={24} aria-hidden="true" />
            <span>TekBazaar</span>
          </Link>

          <form className="site-header__search" role="search" onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor="header-category">
              Category
            </label>
            <select
              id="header-category"
              className="site-header__category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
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
              placeholder="Search food, thrift, printing..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />

            <button type="submit" className="site-header__search-btn" aria-label="Search">
              <Search size={20} aria-hidden="true" />
            </button>
          </form>

          <div className="site-header__actions">
            <Link
              to="/cart"
              className="site-header__icon-link"
              aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            >
              <ShoppingCart size={22} aria-hidden="true" />
              {cartCount > 0 && (
                <span className="site-header__count" aria-hidden="true">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link to="/account" className="site-header__icon-link" aria-label="Account">
              <User size={22} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}