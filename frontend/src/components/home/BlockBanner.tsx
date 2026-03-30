import { useState, useEffect } from 'react'
import { api, type Banner } from '../../api/client'

type Props = {
  config: Record<string, unknown>
}

export default function BlockBanner({ config }: Props) {
  const [banners, setBanners] = useState<Banner[]>([])
  useEffect(() => {
    api.get<Banner[]>('/banners').then((data) => setBanners(Array.isArray(data) ? data : [])).catch(() => setBanners([]))
  }, [])
  const size = (config.size as string) === 'small' ? 'h-36 sm:h-40' : 'h-48 sm:h-56'
  const list = banners ?? []
  if (list.length === 0) return null
  return (
    <section className="mb-10">
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
        {list.map((b) => (
          <a
            key={b.id}
            href={b.link || '#'}
            className={`min-w-[90%] sm:min-w-[600px] snap-center overflow-hidden rounded-2xl ${size} block w-full`}
          >
            <img src={b.image_url} alt="" className={`w-full object-cover ${size}`} />
          </a>
        ))}
      </div>
    </section>
  )
}
