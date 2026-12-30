import { Link } from 'react-router-dom'
import { Star, MapPin, BadgeCheck } from 'lucide-react'
import { getCategories } from '../services/catalog.js'
import { getCategoryIcon } from './categoryIcons.js'
import { formatPriceWithUnit } from '../utils/format.js'
import './ProductCard.css'

// Shows one listing (a product plus its seller, hostel and rating).
export default function ProductCard({ listing }) {
  const category = getCategories().find((item) => item.id === listing.categoryId)
  const Icon = getCategoryIcon(category?.icon)
  const { seller, hostel, rating } = listing

  return (
    <article className="product-card" data-category={listing.categoryId}>
      <div className="product-card__media" aria-hidden="true">
        <Icon size={44} />
        {seller.plan === 'pro' && (
          <span className="badge badge-alert product-card__featured">Featured</span>
        )}
      </div>

      <div className="product-card__body">
        {category && <p className="product-card__category">{category.label}</p>}

        <h3 className="product-card__title">
          <Link to={`/product/${listing.id}`}>{listing.title}</Link>
        </h3>

        <p className="product-card__price">{formatPriceWithUnit(listing.price, listing.unit)}</p>

        {rating.count > 0 ? (
          <p
            className="product-card__rating"
            aria-label={`Rated ${rating.average.toFixed(1)} out of 5 from ${rating.count} ${
              rating.count === 1 ? 'review' : 'reviews'
            }`}
          >
            <Star size={14} fill="currentColor" aria-hidden="true" />
            <span aria-hidden="true">{rating.average.toFixed(1)}</span>
            <span className="product-card__count" aria-hidden="true">
              ({rating.count})
            </span>
          </p>
        ) : (
          <p className="product-card__rating">New seller</p>
        )}

        <p className="product-card__seller">
          <span>{seller.name}</span>
          {seller.verified && (
            <span className="badge badge-verified">
              <BadgeCheck size={12} aria-hidden="true" /> Verified
            </span>
          )}
        </p>

        {hostel && (
          <p className="product-card__place">
            <MapPin size={12} aria-hidden="true" />
            <span>{hostel.name}</span>
          </p>
        )}
      </div>
    </article>
  )
}