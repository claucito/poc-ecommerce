import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, type Order } from '../api/client'

export default function OrderConfirmation() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    if (!id) return
    api.get<Order>(`/orders/${id}`).then(setOrder).catch(() => setOrder(null))
  }, [id])

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-stone-500">Cargando orden...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-stone-800">¡Gracias por tu compra!</h1>
            <p className="text-stone-500">Orden #{order.id}</p>
          </div>
        </div>
        <p className="text-stone-600">
          Enviamos la confirmación a <strong>{order.customer_email}</strong>.
        </p>
        {order.discount_total != null && order.discount_total > 0 && (
          <p className="mt-2 text-sm text-green-700">
            Descuento aplicado: -${order.discount_total.toLocaleString('es-AR')}
            {order.coupon_code && ` (${order.coupon_code})`}
          </p>
        )}
        <p className="mt-2 text-stone-600">
          Total: <strong>${order.total.toLocaleString('es-AR')}</strong>
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-amber-500 px-6 py-3 font-semibold text-white hover:bg-amber-600"
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  )
}
