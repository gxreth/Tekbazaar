import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, LayoutGrid, MapPin, Shirt, Star } from 'lucide-react'
import { getListings, isApiConfigured } from '../api/listings'
import ProductCarousel from '../components/ProductCarousel'
import { CATEGORIES } from '../constants/categories'
import { useAuth } from '../context/useAuth'
import { getSellLink } from '../utils/links'
import './Home.css'

const STEPS = [
  {
    title: 'Find a seller',
    text: 'Search by category or hall, and compare prices and seller ratings.',
  },
  {
    title: 'Choose a safe meetup',
    text: 'Pick a public campus spot or your hall gate for the handover.',
  },
  {
    title: 'Pay and rate',
    text: 'Pay the seller, then leave a rating so other students know who to trust.',
  },
]

function Home() {
  const { user, isAuthenticated } = useAuth()
  const sellLink = getSellLink(isAuthenticated ? user : null)

  const [listings, setListings] = useState([])
  const [status, setStatus] = useState(isApiConfigured ? 'loading' : 'ready')
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    document.title = 'TekBazaar | Buy and sell on KNUST campus'
  }, [])

  useEffect(() => {
    if (!isApiConfigured) return

    let cancelled = false

    getListings({ status: 'available' })
      .then((data) => {
        if (cancelled) return
        setListings(data.slice(0, 8))
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [attempt])

  function handleRetry() {
    setStatus('loading')
    setAttempt((current) => current + 1)
  }

  return (
    <div className="home">
      <section className="home-hero">
        <div>
          <p className="home-hero__intro">The KNUST student marketplace</p>
          <h1>Buy and sell on campus, safely.</h1>
          <p className="home-hero__text">
            Find food, thrift, printing, braiding, tutoring and more from
            student sellers near your hall.
          </p>

          <div className="home-hero__actions">
            <Link to="/browse" className="btn btn-primary">
              Browse listings <ArrowRight size={18} aria-hidden="true" />
            </Link>

            {sellLink && (
              <Link to={sellLink.to} className="btn btn-outline">
                {sellLink.label}
              </Link>
            )}
          </div>

          <ul className="home-hero__trust">
            <li>
              <BadgeCheck size={18} aria-hidden="true" /> Verified sellers
            </li>
            <li>
              <MapPin size={18} aria-hidden="true" /> Safe meetup points
            </li>
            <li>
              <Star size={18} aria-hidden="true" /> Rated by students
            </li>
          </ul>
        </div>

        <aside className="home-promo" aria-labelledby="home-promo-title">
          <Shirt className="home-promo__icon" size={150} aria-hidden="true" />
          <p className="home-promo__day">Every Friday</p>
          <h2 id="home-promo-title">#ThriftFriday</h2>
          <p className="home-promo__text">
            Fresh second-hand finds from student sellers.
          </p>
          <Link to="/browse?category=Clothing" className="btn btn-primary">
            Shop thrift
          </Link>
        </aside>
      </section>

      <section className="home-panel" aria-labelledby="home-categories">
        <div className="home-heading">
          <h2 id="home-categories">Shop by category</h2>
        </div>

        <ul className="home-categories">
          {CATEGORIES.map(({ name, icon: Icon }) => (
            <li key={name}>
              <Link to={`/browse?category=${name}`} className="home-category">
                <span className="home-category__icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                {name}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/browse" className="home-category">
              <span className="home-category__icon">
                <LayoutGrid size={22} aria-hidden="true" />
              </span>
              All listings
            </Link>
          </li>
        </ul>
      </section>

      <section className="home-panel" aria-labelledby="home-newest">
        <div className="home-heading">
          <h2 id="home-newest">Newest listings</h2>
          {listings.length > 0 && (
            <Link to="/browse" className="home-heading__link">
              See all
            </Link>
          )}
        </div>

        {status === 'loading' && (
          <p className="home-status" role="status">
            Loading listings...
          </p>
        )}

        {status === 'error' && (
          <div className="home-status" role="alert">
            <p>The listings could not be loaded. Check your connection and try again.</p>
            <button type="button" className="btn btn-outline" onClick={handleRetry}>
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && listings.length === 0 && (
          <p className="home-status">
            Nothing is listed yet. New items from student sellers will show up here.
          </p>
        )}

        {status === 'ready' && listings.length > 0 && (
          <ProductCarousel listings={listings} label="newest listings" />
        )}
      </section>

      <section aria-labelledby="home-how">
        <div className="home-heading">
          <h2 id="home-how">How it works</h2>
        </div>

        <ol className="home-steps">
          {STEPS.map((step) => (
            <li key={step.title} className="home-step">
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {!isAuthenticated && (
        <section className="home-sell" aria-labelledby="home-sell">
          <div>
            <h2 id="home-sell">Run a business on campus?</h2>
            <p>
              Create a seller account. Once an admin approves it, you can start
              posting listings.
            </p>
          </div>
          <Link to={sellLink.to} className="btn btn-primary">
            Create a seller account
          </Link>
        </section>
      )}
    </div>
  )
}

export default Home
