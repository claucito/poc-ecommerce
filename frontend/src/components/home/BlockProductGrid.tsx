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
      <div className="mb-6 flex items-center justify-between border-b border-neutral-200 pb-3">
        <h2 className="font-serif text-2xl font-bold text-neutral-900">{title}</h2>
        <Link
          to={`/buscar?categoria=${categorySlug}`}
          className="text-sm font-semibold text-brand-green hover:text-brand-green/80 transition-colors flex items-center gap-1"
        >
          Ver todo
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
      <div className={`grid gap-3 ${columns === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'}`}>
        {list.map((p) => (
          <ProductCard key={p.id} product={p} showCategory />
        ))}
      </div>
    </section>
  )
}
