import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api, type Order } from '../../api/client'

const STATUS_LABELS: Record<string, string> = {
  pendiente: 'Pendiente',
  pagada: 'Pagada',
  en_preparacion: 'En preparación',
  enviada: 'Enviada',
  cancelada: 'Cancelada',
}

const STATUS_OPTIONS = [
  'pendiente',
  'pagada',
  'en_preparacion',
  'enviada',
  'cancelada',
] as const

const PAGE_SIZES = [10, 25, 50, 100] as const

type OrdersResponse = { items: Order[]; total: number }

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')
  const [appliedCustomerSearch, setAppliedCustomerSearch] = useState('')
  const [updating, setUpdating] = useState<number | null>(null)

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('limit', String(pageSize))
    params.set('offset', String((page - 1) * pageSize))
    if (statusFilter) params.set('status', statusFilter)
    if (dateFrom) params.set('date_from', dateFrom)
    if (dateTo) params.set('date_to', dateTo)
    if (appliedCustomerSearch) params.set('q', appliedCustomerSearch)
    api
      .get<OrdersResponse>(`/admin/orders?${params.toString()}`)
      .then((data) => {
        setOrders(Array.isArray(data?.items) ? data.items : [])
        setTotal(typeof data?.total === 'number' ? data.total : 0)
      })
      .catch(() => {
        setOrders([])
        setTotal(0)
      })
  }, [page, pageSize, statusFilter, dateFrom, dateTo, appliedCustomerSearch])

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id)
    try {
      await api.patch(`/admin/orders/${id}/status`, { status })
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      )
    } finally {
      setUpdating(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800">Órdenes</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm"
        >
          <option value="">Todas</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Cliente (nombre o email)"
          value={customerSearch}
          onChange={(e) => setCustomerSearch(e.target.value)}
          onBlur={() => { setAppliedCustomerSearch(customerSearch.trim()); setPage(1); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setAppliedCustomerSearch(customerSearch.trim()); setPage(1); } }}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm min-w-[180px]"
        />
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm"
        />
        <span className="text-stone-500">–</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm"
        />
        <span className="ml-auto flex items-center gap-2 text-sm text-stone-600">
          Mostrar
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            className="rounded border border-stone-300 px-2 py-1"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          por página
        </span>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse rounded-xl border border-stone-200 bg-white">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Cliente</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Total</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Estado</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Fecha</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Acción</th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((o) => (
              <tr key={o.id} className="border-b border-stone-100 hover:bg-stone-50">
                <td className="px-4 py-3 text-sm">{o.id}</td>
                <td className="px-4 py-3 text-sm">
                  <p className="font-medium text-stone-800">{o.customer_name}</p>
                  <p className="text-xs text-stone-500">{o.customer_email}</p>
                </td>
                <td className="px-4 py-3 font-medium">
                  ${o.total.toLocaleString('es-AR')}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    disabled={updating === o.id}
                    className="rounded border border-stone-300 px-2 py-1 text-sm"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-sm text-stone-500">
                  {new Date(o.created_at).toLocaleDateString('es-AR')}
                </td>
                <td className="px-4 py-3">
                  {updating === o.id ? (
                    <span className="text-xs text-stone-400">Guardando...</span>
                  ) : (
                    <Link
                      to={`/admin/ordenes/${o.id}`}
                      className="text-sm font-medium text-amber-600 hover:text-amber-700"
                    >
                      Ver detalle
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-stone-500">
            {total} orden(es) · Página {page} de {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50 hover:bg-stone-50"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50 hover:bg-stone-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
