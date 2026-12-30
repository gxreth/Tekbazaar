import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from './ProductCard.jsx'
import './ProductCarousel.css'

// A sideways-scrolling row of product cards. Phones swipe, larger screens get arrow buttons.
export default function ProductCarousel({ listings, label }) {
  const trackRef = useRef(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: false })

  const updateEdges = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setEdges({
      atStart: track.scrollLeft <= 4,
      atEnd: track.scrollLeft + track.clientWidth >= track.scrollWidth - 4,
    })
  }, [])

  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [listings, updateEdges])

  function scrollByPage(direction) {
    const track = trackRef.current
    if (!track) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({
      left: direction * track.clientWidth * 0.9,
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="carousel">
      <button
        type="button"
        className="carousel__btn carousel__btn--prev"
        aria-label={`Previous ${label}`}
        onClick={() => scrollByPage(-1)}
        disabled={edges.atStart}
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>

      <ul className="carousel__track" ref={trackRef} onScroll={updateEdges} aria-label={label}>
        {listings.map((listing) => (
          <li key={listing.id} className="carousel__item">
            <ProductCard listing={listing} />
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="carousel__btn carousel__btn--next"
        aria-label={`Next ${label}`}
        onClick={() => scrollByPage(1)}
        disabled={edges.atEnd}
      >
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  )
}