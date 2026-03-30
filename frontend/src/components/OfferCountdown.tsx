import { useState, useEffect } from 'react'

const PERIOD_MS = 30 * 60 * 1000 // 30 minutos

/**
 * Calcula un instante de fin determinístico para la oferta de un producto:
 * mismo productId + misma ventana de 30 min → mismo fin; al refrescar (F5) no cambia.
 */
function getOfferEndTime(productId: number, fromTime: number = Date.now()): number {
  const offsetMs = (Math.abs(productId) % 30) * 60 * 1000 // 0–30 min según ID
  let periodStart = Math.floor(fromTime / PERIOD_MS) * PERIOD_MS
  let end = periodStart + PERIOD_MS + offsetMs
  while (end <= fromTime) {
    periodStart += PERIOD_MS
    end = periodStart + PERIOD_MS + offsetMs
  }
  return end
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return '00:00:00'
  const s = Math.floor(ms / 1000) % 60
  const m = Math.floor(ms / 60000) % 60
  const h = Math.floor(ms / 3600000)
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
}

type Props = { productId: number }

export default function OfferCountdown({ productId }: Props) {
  const [endTime, setEndTime] = useState(() => getOfferEndTime(productId))
  const [remaining, setRemaining] = useState(() => Math.max(0, endTime - Date.now()))

  useEffect(() => {
    setEndTime(getOfferEndTime(productId))
  }, [productId])

  useEffect(() => {
    const tick = () => {
      const now = Date.now()
      const left = endTime - now
      if (left <= 0) {
        setEndTime((prev) => getOfferEndTime(productId, prev))
      } else {
        setRemaining(left)
      }
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [endTime, productId])

  return (
    <div className="rounded bg-amber-500/95 px-2 py-1 text-center text-xs font-bold text-white shadow">
      Oferta termina en {formatRemaining(remaining)}
    </div>
  )
}
