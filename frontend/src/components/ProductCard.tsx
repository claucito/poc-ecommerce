import { Link } from 'react-router-dom'
import { productPrice, type Product } from '../api/client'
import OfferCountdown from './OfferCountdown'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'

type Props = {
  product: Product
  showCategory?: boolean
}

export default function ProductCard({ product, showCategory }: Props) {
  const { user } = useAuth()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const { original, final, hasDiscount } = productPrice(product)
  const inWishlist = isInWishlist(product.id)

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (inWishlist) removeFromWishlist(product.id)
    else addToWishlist(product.id)
  }

  return (
    <Link
      to={`/producto/${product.slug}`}
      className="group relative flex h-full w-full flex-col rounded-xl bg-white p-4 shadow-sm ring-1 ring-stone-200/80 transition hover:shadow-md hover:ring-stone-300"
    >
      {user && (
        <button
          type="button"
          onClick={handleWishlistClick}
          className={`absolute right-2 top-2 z-10 rounded-full bg-white/90 p-2 shadow-sm transition hover:bg-white hover:shadow ${inWishlist ? 'text-amber-500' : 'text-stone-500'}`}
          aria-label={inWishlist ? 'Quitar de favoritos' : 'Agregar a favoritos'}
        >
          <svg
            className="h-5 w-5"
            fill={inWishlist ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      )}
      <div className="relative aspect-square shrink-0 overflow-hidden rounded-lg bg-stone-100">
        <img
          src={product.image_url || 'https://picsum.photos/400/400'}
          alt={product.name}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        {product.is_new && (
          <span className="absolute left-2 top-2 rounded bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800 shadow-sm">
            Nuevo
          </span>
        )}
        {product.featured && hasDiscount && (
          <div className="absolute bottom-2 left-2 right-2">
            <OfferCountdown productId={product.id} />
          </div>
        )}
      </div>
      <div className="mt-3 flex min-h-0 flex-1 flex-col">
        {showCategory && product.category && (
          <p className="text-xs font-medium uppercase tracking-wide text-amber-600">
            {product.category.name}
          </p>
        )}
        <h3 className="mt-0.5 min-h-[2.5rem] font-semibold text-stone-800 line-clamp-2">
          {product.name}
        </h3>
        <div className="mt-auto pt-2">
          <div className="flex flex-wrap items-baseline gap-2">
            {hasDiscount ? (
              <>
                <span className="text-base text-stone-400 line-through">
                  ${original.toLocaleString('es-AR')}
                </span>
                <span className="text-lg font-bold text-amber-600">
                  ${final.toLocaleString('es-AR')}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-stone-900">
                ${final.toLocaleString('es-AR')}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
