import { Routes, Route } from 'react-router-dom'

import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'

import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Admin from './pages/Admin'

import { useEffect } from 'react'

// Temporary page component
function PagePlaceholder({ title }) {
  useEffect(() => {
    document.title = `${title} | TekBazaar`
  }, [title])

  return (
    <section className="placeholder-page">
      <h1>{title}</h1>
      <p>This page is under development.</p>
    </section>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>

        {/* Public pages */}
        <Route path="/" element={<Home />} />

        <Route
          path="/browse"
          element={<PagePlaceholder title="Browse Listings" />}
        />

        <Route
          path="/listings/:id"
          element={<PagePlaceholder title="Listing Details" />}
        />

        {/* Guest-only authentication pages */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        {/* Protected buyer pages */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/saved"
            element={<PagePlaceholder title="Saved Items" />}
          />

          <Route
            path="/cart"
            element={<PagePlaceholder title="Shopping Cart" />}
          />

          <Route
            path="/checkout"
            element={<PagePlaceholder title="Checkout" />}
          />
        </Route>

        {/* Protected seller pages */}
        <Route element={<ProtectedRoute role="seller" />}>
          <Route
            path="/seller"
            element={<PagePlaceholder title="Seller Dashboard" />}
          />

          <Route
            path="/seller/orders"
            element={<PagePlaceholder title="Seller Orders" />}
          />

          <Route
            path="/seller/listings/new"
            element={<PagePlaceholder title="Add New Listing" />}
          />

          <Route
            path="/seller/listings/:id/edit"
            element={<PagePlaceholder title="Edit Listing" />}
          />
        </Route>

        {/* Protected admin page */}
        <Route element={<ProtectedRoute role="admin" />}>
        <Route
        path="/admin"
        element={<Admin />}
        />
      </Route>

        {/* Page not found */}
        <Route
          path="*"
          element={<PagePlaceholder title="404 - Page Not Found" />}
        />

      </Route>
    </Routes>
  )
}

export default App