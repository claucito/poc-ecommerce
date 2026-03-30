import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api, type Product, type Category } from '../../api/client'
import ProductCard from '../ProductCard'

type Props = {
  config: Record<string, unknown>
}

export default function BlockCategoryBlocks({ config }: Props) {
  const [categories, setCategories] = useState<Category[]>([])
  const [byCategory, setByCategory] = useState<Record<string, Product[]>>({})
  const limitCat = Math.min(12, Math.max(1, Number(config.limit_categories) || 6))
  const limitProd = Math.min(12, Math.max(1, Number(config.products_per_category) || 8))

  useEffect(() => {
    api.get<Category[]>('/categories').then((cats) => {
      const list = Array.isArray(cats) ? cats : []
      setCategories(list.slice(0, limitCat))
      list.slice(0, limitCat).forEach((c) => {
        api
          .get<Product[]>(`/products/category/${c.slug}`)
          .then((prods) => setByCategory((prev) => ({ ...prev, [c.slug]: (Array.isArray(prods) ? prods : []).slice(0, limitProd) })))
          .catch(() => setByCategory((prev) => ({ ...prev, [c.slug]: [] })))
      })
    }).catch(() => setCategories([]))
  }, [limitCat, limitProd])

  const catList = categories ?? []
  return (
    <>
      {catList.map((cat) => {
        const prods = byCategory[cat.slug] ?? []
        if (prods.length === 0) return null
        return (
          <section key={cat.id} className="mb-12">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-stone-800">{cat.name}</h2>
              <Link
                to={`/buscar?categoria=${cat.slug}`}
                className="text-sm font-medium text-amber-600 hover:text-amber-700"
              >
                Ver todo
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {prods.map((p) => (
                <ProductCard key={p.id} product={p} showCategory />
              ))}
            </div>
          </section>
        )
      })}
    </>
  )
}
