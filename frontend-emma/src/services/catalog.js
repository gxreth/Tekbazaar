// Every page gets its catalog data from this file.
// The functions return promises, like a real server request would,
// so a backend can replace the storage later without changing the pages.

import { CATEGORIES, AREAS, HOSTELS, MEETUP_POINTS } from '../data/campus.js'
import { SELLERS } from '../data/sellers.js'
import { PRODUCTS } from '../data/products.js'
import { REVIEWS } from '../data/reviews.js'
import { seedIfEmpty } from './storage.js'

// ---------- Fixed campus lists ----------
export const getCategories = () => CATEGORIES
export const getAreas = () => AREAS
export const getHostels = () => HOSTELS
export const getMeetupPoints = () => MEETUP_POINTS

// ---------- Saved data (sellers, products, reviews) ----------
export async function getSellers() {
  return seedIfEmpty('sellers', SELLERS)
}

export async function getProducts() {
  return seedIfEmpty('products', PRODUCTS)
}

export async function getReviews() {
  return seedIfEmpty('reviews', REVIEWS)
}

export async function getSeller(sellerId) {
  const sellers = await getSellers()
  return sellers.find((seller) => seller.id === sellerId) ?? null
}

export async function getReviewsForSeller(sellerId) {
  const reviews = await getReviews()
  return reviews
    .filter((review) => review.sellerId === sellerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// ---------- Ratings ----------
export function summarizeRatings(reviews) {
  if (reviews.length === 0) return { average: 0, count: 0 }
  const total = reviews.reduce((sum, review) => sum + review.rating, 0)
  return {
    average: Math.round((total / reviews.length) * 10) / 10,
    count: reviews.length,
  }
}

// ---------- Listings (a product plus its seller, hostel and rating) ----------
const PLAN_RANK = { pro: 2, plus: 1, free: 0 }
const planRank = (seller) => PLAN_RANK[seller.plan] ?? 0

function buildListing(product, sellers, reviews) {
  const seller = sellers.find((item) => item.id === product.sellerId)
  if (!seller || seller.suspended) return null

  const hostel = HOSTELS.find((item) => item.id === seller.hostelId) ?? null
  const rating = summarizeRatings(reviews.filter((review) => review.sellerId === seller.id))

  return { ...product, seller, hostel, areaId: hostel ? hostel.areaId : null, rating }
}

function hasNumber(value) {
  return value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value))
}

const SORTERS = {
  // Paid plans first (the "featured" perk), then the best rated.
  featured: (a, b) =>
    planRank(b.seller) - planRank(a.seller) || b.rating.average - a.rating.average,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating.average - a.rating.average || b.rating.count - a.rating.count,
}

export async function getListing(productId) {
  const [products, sellers, reviews] = await Promise.all([
    getProducts(),
    getSellers(),
    getReviews(),
  ])
  const product = products.find((item) => item.id === productId)
  return product ? buildListing(product, sellers, reviews) : null
}

export async function searchListings({
  query = '',
  categoryId = '',
  areaId = '',
  minPrice = '',
  maxPrice = '',
  sort = 'featured',
} = {}) {
  const [products, sellers, reviews] = await Promise.all([
    getProducts(),
    getSellers(),
    getReviews(),
  ])
  const text = query.trim().toLowerCase()

  const listings = products
    .filter((product) => product.available)
    .map((product) => buildListing(product, sellers, reviews))
    .filter(Boolean)
    .filter((listing) => !categoryId || listing.categoryId === categoryId)
    .filter((listing) => !areaId || listing.areaId === areaId)
    .filter((listing) => !hasNumber(minPrice) || listing.price >= Number(minPrice))
    .filter((listing) => !hasNumber(maxPrice) || listing.price <= Number(maxPrice))
    .filter(
      (listing) =>
        !text ||
        [listing.title, listing.description, listing.seller.name].some((field) =>
          field.toLowerCase().includes(text),
        ),
    )

  return listings.sort(SORTERS[sort] ?? SORTERS.featured)
}