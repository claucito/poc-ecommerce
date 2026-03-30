import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, type Product } from '../api/client'
import ProductCard from '../components/ProductCard'

export default function Search() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const categoria = searchParams.get('categoria') || ''
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const setSafe = (data: Product[] | null) => {
      setProducts(Array.isArray(data) ? data : [])
      setLoading(false)
    }
    if (categoria && !q) {
      api.get<Product[]>(`/products/category/${categoria}`).then(setSafe).catch(() => setSafe([]))
    } else if (q) {
      api.get<Product[]>(`/products/search?q=${encodeURIComponent(q)}&limit=50`).then(setSafe).catch(() => setSafe([]))
    } else {
      setProducts([])
      setLoading(false)
    }
  }, [q, categoria])

  const list = products ?? []
  const title = categoria ? `Categoría: ${categoria}` : q ? `Búsqueda: "${q}"` : 'Todos los productos'
  const isEmpty = !loading && list.length === 0

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-stone-800">{title}</h1>
      {loading ? (
        <p className="text-stone-500">Cargando...</p>
      ) : isEmpty ? (
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-8 text-center">
          <p className="text-lg font-medium text-stone-700">No se encontraron productos</p>
          <p className="mt-2 text-stone-500">
            {q ? `No hay resultados para "${q}".` : categoria ? `No hay productos en esta categoría.` : 'Probá con otra búsqueda o categoría.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} showCategory />
          ))}
        </div>
      )}
    </div>
  )
}
