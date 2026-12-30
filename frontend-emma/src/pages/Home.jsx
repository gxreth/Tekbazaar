import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, MapPin, Shirt, Star } from 'lucide-react'
import ProductCarousel from '../components/ProductCarousel.jsx'
import { getCategoryIcon } from '../components/categoryIcons.js'
import { getCategories, searchListings } from '../services/catalog.js'
import './Home.css'

const STEPS = [
  {
    title: 'Find a seller',
    text: 'Search by category or hostel area and compare student sellers, prices and ratings.',
  },
  {
    title: 'Choose a safe meetup',
    text: 'Pick a public campus spot or your hostel gate for the handover.',
  },
  {
    title: 'Pay and rate',
    text: 'Pay the seller, then leave a rating so other students know who to trust.',
  },
]

export default function Home() {
  const categories = getCategories()
  const [listings, setListings] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let cancelled = false

    searchListings({ sort: 'featured' })
      .then((items) => {
        if (cancelled) return
        setListings(items.slice(0, 8))
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div>
      <title>TekBazaar | Buy and sell on KNUST campus</title>
      <meta
        name="description"
        content="Find food, thrift clothing, printing, braiding, tutoring and more from trusted student sellers near your KNUST hostel."
      />

      <section className="container home-hero-wrap">
        <div className="home-hero">
          <div>
            <p className="home-hero__eyebrow">The KNUST student marketplace</p>
            <h1>Buy and sell on campus, safely.</h1>
            <p className="home-hero__text">
              Find food, thrift, printing, braiding, tutoring and more from student sellers near
              your hostel.
            </p>

            <div className="home-hero__actions">
              <Link to="/browse" className="btn btn-primary">
                Browse listings <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/sell" className="btn btn-outline">
                Sell on TekBazaar
              </Link>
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

          <aside className="home-promo" aria-label="This week's promotion">
            <Shirt className="home-promo__icon" size={150} aria-hidden="true" />
            <p className="home-promo__dates">Every Friday</p>
            <h2 className="home-promo__title">#ThriftFriday</h2>
            <p className="home-promo__text">Fresh second-hand finds from Kofi Thrifts.</p>
            <Link to="/browse?category=thrift" className="btn btn-primary">
              Shop thrift
            </Link>
          </aside>
        </div>
      </section>

      <section className="container home-section" aria-labelledby="home-categories">
        <div className="home-panel">
          <div className="home-section__head">
            <h2 id="home-categories">Shop by category</h2>
          </div>
          <ul className="home-cats">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.icon)
              return (
                <li key={category.id}>
                  <Link to={`/browse?category=${category.id}`} className="home-cat">
                    <span className="home-cat__icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span>{category.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="container home-section" aria-labelledby="home-featured">
        <div className="home-panel">
          <div className="home-section__head">
            <h2 id="home-featured">Featured on TekBazaar</h2>
            <Link to="/browse" className="home-section__link">
              See all
            </Link>
          </div>

          {status === 'loading' && (
            <p className="home-status" role="status">
              Loading listings...
            </p>
          )}
          {status === 'error' && (
            <p className="home-status" role="alert">
              We could not load the listings. Please refresh the page.
            </p>
          )}
          {status === 'ready' && <ProductCarousel listings={listings} label="featured listings" />}

          <p className="home-note">
            The sellers, listings and reviews shown here are sample data for this demo.
          </p>
        </div>
      </section>

      <section className="container home-section" aria-labelledby="home-how">
        <div className="home-section__head">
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

      <section className="container home-section" aria-labelledby="home-sell">
        <div className="home-sell">
          <div>
            <h2 id="home-sell">Run a business on campus?</h2>
            <p>Start free. Upgrade when you are ready for more listings and a verified badge.</p>
          </div>
          <Link to="/pricing" className="btn btn-primary">
            See seller plans
          </Link>
        </div>
      </section>
    </div>
  )
}       