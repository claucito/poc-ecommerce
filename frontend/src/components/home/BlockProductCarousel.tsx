import { useState, useEffect } from 'react'
import { api, type Product } from '../../api/client'
import ProductCard from '../ProductCard'

type Props = {
  config: Record<string, unknown>
}

export default function BlockProductCarousel({ config }: Props) {
  const [products, setProducts] = useState<Product[]>([])
  const title = (config.title as string) || 'Productos'
  const source = (config.source as string) || 'new'
  const limit = Math.min(20, Math.max(1, Number(config.limit) || 8))

  useEffect(() => {
    const setSafe = (d: Product[] | null) => setProducts((Array.isArray(d) ? d : []).slice(0, limit))
    if (source === 'featured') {
      api.get<Product[]>(`/products/featured`).then(setSafe).catch(() => setProducts([]))
    } else if (source === 'new') {
      api.get<Product[]>(`/products/new`).then(setSafe).catch(() => setProducts([]))
    } else {
      setProducts([])
    }
  }, [source, limit])

  const list = products ?? []
  if (list.length === 0) return null
  return (
    <section className="mb-12">
      <div className="mb-6 border-b border-neutral-200 pb-3">
        <h2 className="font-serif text-2xl font-bold text-neutral-900">{title}</h2>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
        {list.map((p) => (
          <div key={p.id} className="flex w-44 shrink-0 snap-center sm:w-52">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  )
}
