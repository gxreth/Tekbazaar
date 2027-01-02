import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, MapPin, Package, Star } from 'lucide-react'
import { getPhotoUrl } from '../api/listings'
import { CATEGORIES } from '../constants/categories'
import { formatPrice } from '../utils/format'
import './ProductCard.css'

// Shows one listing from GET /api/listings. The whole card is one link.
function ProductCard({ listing }) {
  const [photoFailed, setPhotoFailed] = useState(false)

  const photo = getPhotoUrl(listing.photo_url)
  const category = CATEGORIES.find((item) => item.name === listing.category)
  const Icon = category?.icon ?? Package

  return (
    <article className="product-card" data-category={listing.category}>
      <div className="product-card__media">
        {photo && !photoFailed ? (
          <img
            src={photo}
            alt={listing.image_alt || ''}
            loading="lazy"
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <Icon size={44} aria-hidden="true" />
        )}
      </div>

      <div className="product-card__body">
        <p className="product-card__category">{listing.category}</p>

        <h3 className="product-card__title">
          <Link to={`/listings/${listing.id}`}>{listing.title}</Link>
        </h3>

        <p className="product-card__price">{formatPrice(listing.price)}</p>

        {listing.seller_review_count > 0 ? (
          <p className="product-card__rating">
            <Star size={14} fill="currentColor" aria-hidden="true" />
            <span className="visually-hidden">Seller rated</span>
            {Number(listing.seller_rating).toFixed(1)}
            <span className="visually-hidden">out of 5, number of reviews:</span>
            <span className="product-card__count">({listing.seller_review_count})</span>
          </p>
        ) : (
          <p className="product-card__rating">No reviews yet</p>
        )}

        <p className="product-card__seller">
          {listing.seller_name}
          {Boolean(listing.seller_verified) && (
            <span className="product-card__verified">
              <BadgeCheck size={12} aria-hidden="true" /> Verified
            </span>
          )}
        </p>

        <p className="product-card__place">
          <MapPin size={12} aria-hidden="true" />
          {listing.hall}
        </p>
      </div>
    </article>
  )
}

export default ProductCard
