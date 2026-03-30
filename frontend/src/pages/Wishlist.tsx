import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { customerApi, productPrice, productImages, type Product } from '../api/client'

export default function Wishlist() {
  const { user, loading } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [loadingList, setLoadingList] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoadingList(false)
      return
    }
    customerApi
      .get<Product[]>('/customer/wishlist')
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoadingList(false))
  }, [user])

  const removeFromWishlist = async (productId: number) => {
    try {
      await customerApi.delete(`/customer/wishlist/${productId}`)
      setProducts((prev) => prev.filter((p) => p.id !== productId))
    } catch {
      // ignore
    }
  }

  if (loading || loadingList) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <p className="text-stone-500">Cargando favoritos...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-2xl font-bold text-stone-800">Mis favoritos</h1>
        <p className="mt-2 text-stone-600">Iniciá sesión para guardar productos en favoritos.</p>
        <Link to="/ingresar" className="mt-4 inline-block text-amber-600 hover:underline">
          Iniciar sesión
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-bold text-stone-800">Mis favoritos</h1>
      {products.length === 0 ? (
        <p className="mt-4 text-stone-600">Aún no tenés productos en favoritos.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const priceInfo = productPrice(p)
            const images = productImages(p)
            return (
              <div
                key={p.id}
                className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white"
              >
                <Link to={`/producto/${p.slug}`} className="block">
                  {images[0] ? (
                    <img
                      src={images[0]}
                      alt={p.name}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="h-48 w-full bg-stone-200" />
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <Link to={`/producto/${p.slug}`} className="font-medium text-stone-800 hover:text-amber-600">
                    {p.name}
                  </Link>
                  <div className="mt-2 flex items-baseline gap-2">
                    {priceInfo.hasDiscount ? (
                      <>
                        <span className="text-stone-400 line-through text-sm">
                          ${priceInfo.original.toLocaleString('es-AR')}
                        </span>
                        <span className="font-semibold text-amber-600">
                          ${priceInfo.final.toLocaleString('es-AR')}
                        </span>
                      </>
                    ) : (
                      <span className="font-semibold text-stone-800">
                        ${priceInfo.final.toLocaleString('es-AR')}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(p.id)}
                    className="mt-auto pt-2 text-left text-sm text-stone-500 hover:text-red-600"
                  >
                    Quitar de favoritos
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
