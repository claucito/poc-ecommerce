import { useState, useEffect, useCallback } from 'react'

type Props = {
  images: string[]
  alt: string
}

const ArrowLeft = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
)
const ArrowRight = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
)

export default function ProductGallery({ images, alt }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [zoomOpen, setZoomOpen] = useState(false)

  const list = images.length > 0 ? images : ['https://picsum.photos/600/600']
  const mainSrc = list[selectedIndex]!
  const hasMultiple = list.length > 1

  const goPrev = useCallback(
    () => setSelectedIndex((i) => (i <= 0 ? list.length - 1 : i - 1)),
    [list.length]
  )
  const goNext = useCallback(
    () => setSelectedIndex((i) => (i >= list.length - 1 ? 0 : i + 1)),
    [list.length]
  )

  useEffect(() => {
    if (zoomOpen) {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setZoomOpen(false)
        else if (hasMultiple && e.key === 'ArrowLeft') goPrev()
        else if (hasMultiple && e.key === 'ArrowRight') goNext()
      }
      document.addEventListener('keydown', onKey)
      document.body.style.overflow = 'hidden'
      return () => {
        document.removeEventListener('keydown', onKey)
        document.body.style.overflow = ''
      }
    }
  }, [zoomOpen, hasMultiple, goPrev, goNext])

  return (
    <div className="flex flex-col gap-3">
      {/* Imagen principal (click para zoom) */}
      <div className="relative overflow-hidden rounded-2xl bg-stone-100">
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); goPrev() }}
              className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-md transition hover:bg-white hover:shadow-lg"
              aria-label="Imagen anterior"
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); goNext() }}
              className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-md transition hover:bg-white hover:shadow-lg"
              aria-label="Imagen siguiente"
            >
              <ArrowRight />
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="block w-full cursor-zoom-in text-left"
        >
          <img
            src={mainSrc}
            alt={alt}
            className="aspect-square w-full object-cover transition hover:opacity-95"
          />
        </button>
      </div>

      {/* Carrusel de miniaturas */}
      {hasMultiple && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:border-stone-300 hover:bg-stone-50"
            aria-label="Imagen anterior"
          >
            <ArrowLeft />
          </button>
          <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
            {list.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => setSelectedIndex(i)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  selectedIndex === i ? 'border-amber-500 ring-1 ring-amber-500' : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={goNext}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:border-stone-300 hover:bg-stone-50"
            aria-label="Imagen siguiente"
          >
            <ArrowRight />
          </button>
        </div>
      )}

      {/* Modal zoom */}
      {zoomOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/80"
            onClick={() => setZoomOpen(false)}
            aria-hidden
          />
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={() => setZoomOpen(false)}
          >
            <div className="relative flex max-h-[90vh] max-w-full items-center justify-center" onClick={(e) => e.stopPropagation()}>
              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    className="absolute left-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-lg transition hover:bg-white md:left-4"
                    aria-label="Imagen anterior"
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="absolute right-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-lg transition hover:bg-white md:right-4"
                    aria-label="Imagen siguiente"
                  >
                    <ArrowRight />
                  </button>
                </>
              )}
              <img
                src={mainSrc}
                alt={alt}
                className="max-h-[90vh] max-w-full cursor-zoom-out rounded-lg object-contain shadow-2xl"
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
