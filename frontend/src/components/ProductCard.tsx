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

  const discountPct = hasDiscount && product.discount_type === 'percentage'
    ? product.discount_value
    : hasDiscount && product.discount_type === 'fixed'
    ? Math.round((original - final) / original * 100)
    : 0

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (inWishlist) removeFromWishlist(product.id)
    else addToWishlist(product.id)
  }

  return (
    <Link
      to={`/producto/${product.slug}`}
      className="group relative flex h-full w-full flex-col rounded-xl bg-white p-3 shadow-sm border border-neutral-200 transition hover:shadow-lg hover:border-neutral-300"
    >
      {user && (
        <button
          type="button"
          onClick={handleWishlistClick}
          className={`absolute right-2 top-2 z-10 rounded-full bg-white/90 p-2 shadow transition hover:bg-white hover:shadow-md ${inWishlist ? 'text-brand-offer-red' : 'text-neutral-400'}`}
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

      {/* Discount badge */}
      {hasDiscount && discountPct > 0 && (
        <div className="absolute left-2 top-2 z-10">
          <span className="rounded bg-brand-offer-red px-2 py-1 text-xs font-bold text-white shadow">
            -{discountPct}%
          </span>
        </div>
      )}

      {/* New badge */}
      {product.is_new && !hasDiscount && (
        <span className="absolute left-2 top-2 z-10 rounded bg-brand-green px-2 py-1 text-xs font-bold text-white shadow">
          Nuevo
        </span>
      )}

      <div className="relative aspect-square shrink-0 overflow-hidden rounded-lg bg-neutral-100">
        <img
          src={product.image_url || 'https://picsum.photos/400/400'}
          alt={product.name}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        {hasDiscount && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-white">
                ${final.toLocaleString('es-AR')}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-1">
        {showCategory && product.category && (
          <p className="text-xs font-medium uppercase tracking-wide text-brand-green">
            {product.category.name}
          </p>
        )}
        <h3 className="min-h-[2.5rem] font-semibold text-neutral-900 line-clamp-2 leading-tight">
          {product.name}
        </h3>

        {hasDiscount ? (
          <div className="mt-auto space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="text-sm text-neutral-400 line-through">
                ${original.toLocaleString('es-AR')}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-brand-offer-red">
                ${final.toLocaleString('es-AR')}
              </span>
              <span className="text-xs font-medium text-brand-green">
                ¡Ahorra ${(original - final).toLocaleString('es-AR')}!
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-auto pt-1">
            <span className="text-xl font-bold text-neutral-900">
              ${final.toLocaleString('es-AR')}
            </span>
          </div>
        )}

        {product.featured && hasDiscount && (
          <div className="mt-2">
            <OfferCountdown productId={product.id} />
          </div>
        )}
      </div>
    </Link>
  )
}
