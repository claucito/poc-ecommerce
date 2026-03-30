import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'
import { api, productPrice, productImages, type Product } from '../api/client'
import OfferCountdown from '../components/OfferCountdown'
import ProductGallery from '../components/ProductGallery'

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { addItem } = useCart()
  const { user } = useAuth()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const [product, setProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)

  useEffect(() => {
    if (!slug) return
    api.get<Product>(`/products/${slug}`).then(setProduct).catch(() => setProduct(null))
  }, [slug])

  const inWishlist = product ? isInWishlist(product.id) : false

  const toggleWishlist = async () => {
    if (!user || !product) return
    setWishlistLoading(true)
    try {
      if (inWishlist) {
        await removeFromWishlist(product.id)
      } else {
        await addToWishlist(product.id)
      }
    } finally {
      setWishlistLoading(false)
    }
  }

  const priceInfo = product ? productPrice(product) : null

  const handleAddToCart = () => {
    if (!product || quantity < 1 || quantity > product.stock) return
    const finalPrice = priceInfo?.final ?? product.price
    addItem({
      product_id: product.id,
      quantity,
      unit_price: finalPrice,
      name: product.name,
      image_url: product.image_url,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-stone-500">Producto no encontrado.</p>
      </div>
    )
  }

  const inStock = product.stock > 0
  const maxQty = Math.min(product.stock, 99)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative">
          <ProductGallery images={productImages(product)} alt={product.name} />
          {product.is_new && (
            <span className="absolute left-3 top-3 z-10 rounded-md bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-800 shadow-sm">
              Nuevo
            </span>
          )}
        </div>
        <div>
          {product.category && (
            <p className="text-sm font-medium uppercase tracking-wide text-amber-600">
              {product.category.name}
            </p>
          )}
          <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
            {product.name}
          </h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            {priceInfo?.hasDiscount ? (
              <>
                <span className="text-xl text-stone-400 line-through">
                  ${priceInfo.original.toLocaleString('es-AR')}
                </span>
                <span className="text-3xl font-bold text-amber-600">
                  ${priceInfo.final.toLocaleString('es-AR')}
                </span>
              </>
            ) : (
              <span className="text-3xl font-bold text-stone-900">
                ${(priceInfo?.final ?? product.price).toLocaleString('es-AR')}
              </span>
            )}
          </div>
          {product.featured && priceInfo?.hasDiscount && (
            <div className="mt-3">
              <OfferCountdown productId={product.id} />
            </div>
          )}
          <p className="mt-4 text-stone-600">{product.description}</p>
          <p className="mt-2 text-sm text-stone-500">
            {inStock ? `Stock: ${product.stock} unidades` : 'Sin stock'}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-lg border border-stone-300">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-2 text-stone-600 hover:bg-stone-100 disabled:opacity-50"
                disabled={quantity <= 1}
              >
                −
              </button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                className="px-4 py-2 text-stone-600 hover:bg-stone-100 disabled:opacity-50"
                disabled={quantity >= maxQty}
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock || quantity > product.stock}
              className={`rounded-lg px-6 py-3 font-semibold text-white transition ${
                added
                  ? 'bg-emerald-600'
                  : inStock
                    ? 'bg-amber-500 hover:bg-amber-600'
                    : 'cursor-not-allowed bg-stone-400'
              }`}
            >
              {added ? 'Agregado al carrito' : inStock ? 'Agregar al carrito' : 'Sin stock'}
            </button>
            {user && (
              <button
                type="button"
                onClick={toggleWishlist}
                disabled={wishlistLoading}
                className={`rounded-lg border px-4 py-3 transition ${
                  inWishlist
                    ? 'border-amber-500 bg-amber-50 text-amber-700'
                    : 'border-stone-300 text-stone-600 hover:bg-stone-50'
                }`}
                title={inWishlist ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              >
                <svg className="h-5 w-5" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
