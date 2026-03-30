import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api, type Product } from '../../api/client'
import ProductCard from '../ProductCard'

type Props = {
  config: Record<string, unknown>
}

export default function BlockProductGrid({ config }: Props) {
  const [products, setProducts] = useState<Product[]>([])
  const title = (config.title as string) || 'Productos'
  const categorySlug = config.category_slug as string
  const limit = Math.min(20, Math.max(1, Number(config.limit) || 8))
  const columns = Number(config.columns) === 2 ? 2 : 4

  useEffect(() => {
    if (!categorySlug) return
    api
      .get<Product[]>(`/products/category/${categorySlug}`)
      .then((data) => setProducts((Array.isArray(data) ? data : []).slice(0, limit)))
      .catch(() => setProducts([]))
  }, [categorySlug, limit])

  const list = products ?? []
  if (list.length === 0) return null
  return (
    <section className="mb-12">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-stone-800">{title}</h2>
        <Link to={`/buscar?categoria=${categorySlug}`} className="text-sm font-medium text-amber-600 hover:text-amber-700">
          Ver todo
        </Link>
      </div>
      <div className={`grid gap-4 ${columns === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'}`}>
        {list.map((p) => (
          <ProductCard key={p.id} product={p} showCategory />
        ))}
      </div>
    </section>
  )
}
