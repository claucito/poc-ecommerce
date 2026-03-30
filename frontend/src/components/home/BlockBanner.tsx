import { useState, useEffect } from 'react'
import { api, type Banner } from '../../api/client'

type Props = {
  config: Record<string, unknown>
}

export default function BlockBanner({ config }: Props) {
  const [banners, setBanners] = useState<Banner[]>([])
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    api.get<Banner[]>('/banners').then((data) => setBanners(Array.isArray(data) ? data : [])).catch(() => setBanners([]))
  }, [])
  const list = banners ?? []
  if (list.length === 0) return null

  const size = (config.size as string) === 'small' ? 'h-40 sm:h-48' : 'h-48 sm:h-64 md:h-72'

  return (
    <section className="mb-10 relative">
      <div className="relative overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {list.map((b) => (
            <a
              key={b.id}
              href={b.link || '#'}
              className="min-w-full block w-full"
            >
              <img src={b.image_url} alt="" className={`w-full object-cover ${size}`} />
            </a>
          ))}
        </div>

        {/* Dots */}
        {list.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {list.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 w-2 rounded-full transition-all ${i === current ? 'bg-white w-6' : 'bg-white/50 hover:bg-white/70'}`}
                aria-label={`Banner ${i + 1}`}
              />
            ))}
          </div>
        )}

        {/* Arrows */}
        {list.length > 1 && (
          <>
            <button
              onClick={() => setCurrent((c) => (c - 1 + list.length) % list.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-neutral-800 shadow hover:bg-white transition-all"
              aria-label="Anterior"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => setCurrent((c) => (c + 1) % list.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-neutral-800 shadow hover:bg-white transition-all"
              aria-label="Siguiente"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
      </div>
    </section>
  )
}
