import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, type Order, type OrderItem, type Product } from '../../api/client'

const STATUS_LABELS: Record<string, string> = {
  pendiente: 'Pendiente',
  pagada: 'Pagada',
  en_preparacion: 'En preparación',
  enviada: 'Enviada',
  cancelada: 'Cancelada',
}

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    if (!id) return
    api.get<Order>(`/orders/${id}`).then(setOrder).catch(() => setOrder(null))
  }, [id])

  // Fallback: si el backend no devolvió nombre/slug del producto, cargar desde admin/products
  useEffect(() => {
    if (!order?.items?.length) return
    const needsEnrich = order.items.filter(
      (it) => it.product_id && (!it.product_name || !it.product_slug)
    )
    if (needsEnrich.length === 0) return
    let cancelled = false
    Promise.all(
      needsEnrich.map((it) =>
        api.get<Product>(`/admin/products/${it.product_id}`).catch(() => null)
      )
    ).then((products) => {
      if (cancelled) return
      const byId = new Map(
        needsEnrich.map((it, idx) => [it.product_id, products[idx]])
      )
      const items: OrderItem[] = (order.items ?? []).map((it) => {
        const prod = byId.get(it.product_id)
        if (!prod || (it.product_name && it.product_slug)) return it
        return {
          ...it,
          product_name: it.product_name || prod.name,
          product_slug: it.product_slug || prod.slug,
        }
      })
      setOrder({ ...order, items })
    })
    return () => {
      cancelled = true
    }
  }, [order?.id])

  if (!order) {
    return (
      <div className="py-8 text-stone-500">
        {id ? 'Cargando detalle de la compra...' : 'Orden no especificada.'}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4">
        <Link
          to="/admin/ordenes"
          className="text-sm font-medium text-amber-600 hover:text-amber-700"
        >
          ← Volver al listado de órdenes
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-stone-800">Detalle de la compra #{order.id}</h1>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-semibold text-stone-800">Cliente</h2>
          <p className="mt-1 font-medium text-stone-900">{order.customer_name}</p>
          <p className="text-sm text-stone-500">{order.customer_email}</p>
          <p className="mt-2 text-sm text-stone-600">{order.address}</p>
          <p className="text-sm text-stone-600">{order.phone}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-semibold text-stone-800">Estado y fechas</h2>
          <p className="mt-1">
            <span className="rounded bg-stone-100 px-2 py-0.5 text-sm font-medium text-stone-700">
              {STATUS_LABELS[order.status] ?? order.status}
            </span>
          </p>
          <p className="mt-2 text-sm text-stone-500">
            Creada: {new Date(order.created_at).toLocaleString('es-AR')}
          </p>
          <p className="text-sm text-stone-500">
            Actualizada: {new Date(order.updated_at).toLocaleString('es-AR')}
          </p>
        </div>
      </div>
      <div className="mt-6 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="font-semibold text-stone-800">Ítems</h2>
        <table className="mt-4 w-full border-collapse">
          <thead>
            <tr className="border-b border-stone-200 text-left text-sm text-stone-500">
              <th className="pb-2 pr-4">Artículo</th>
              <th className="pb-2 pr-4">Cantidad</th>
              <th className="pb-2 pr-4">P. unit.</th>
              <th className="pb-2">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {(order.items || []).map((it) => (
              <tr key={it.id} className="border-b border-stone-100 text-sm">
                <td className="py-3 pr-4">
                  <span className="sr-only" aria-hidden="true" data-product-id={it.product_id} />
                  {it.product_slug ? (
                    <Link
                      to={`/producto/${it.product_slug}`}
                      className="font-medium text-amber-600 hover:text-amber-700 hover:underline"
                    >
                      {it.product_name || `Producto #${it.product_id}`}
                    </Link>
                  ) : (
                    <span>{it.product_name || `Producto #${it.product_id}`}</span>
                  )}
                </td>
                <td className="py-3 pr-4">{it.quantity}</td>
                <td className="py-3 pr-4">${it.unit_price.toLocaleString('es-AR')}</td>
                <td className="py-3">${it.subtotal.toLocaleString('es-AR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-right text-lg font-bold text-stone-900">
          Total: ${order.total.toLocaleString('es-AR')}
        </p>
      </div>
    </div>
  )
}
