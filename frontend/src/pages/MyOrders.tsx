import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { customerApi, type Order } from '../api/client'

const STATUS_LABELS: Record<string, string> = {
  pendiente: 'Pendiente',
  pagada: 'Pagada',
  en_preparacion: 'En preparación',
  enviada: 'Enviada',
  cancelada: 'Cancelada',
}

export default function MyOrders() {
  const { user, loading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoadingOrders(false)
      return
    }
    customerApi
      .get<Order[]>('/customer/orders')
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false))
  }, [user])

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <p className="text-stone-500">Cargando...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <p className="text-stone-600">Iniciá sesión para ver tu historial de órdenes.</p>
        <Link to="/ingresar" className="mt-4 inline-block text-amber-600 hover:underline">
          Iniciar sesión
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-stone-800">Mis órdenes</h1>
      {loadingOrders ? (
        <p className="mt-4 text-stone-500">Cargando órdenes...</p>
      ) : orders.length === 0 ? (
        <p className="mt-4 text-stone-600">Aún no tenés órdenes.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                to={`/orden/${o.id}`}
                className="block rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-amber-200 hover:shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-stone-800">Orden #{o.id}</span>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                      o.status === 'cancelada'
                        ? 'bg-stone-200 text-stone-600'
                        : o.status === 'enviada'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {STATUS_LABELS[o.status] ?? o.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-500">
                  {new Date(o.created_at).toLocaleDateString('es-AR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
                <p className="mt-2 font-semibold text-stone-800">
                  ${o.total.toLocaleString('es-AR')}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link to="/cuenta" className="mt-6 inline-block text-sm text-amber-600 hover:underline">
        ← Volver a Mi cuenta
      </Link>
    </div>
  )
}
