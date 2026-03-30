import { useState, useEffect } from 'react'
import { api, type MetricsResult } from '../../api/client'

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<MetricsResult | null>(null)
  const [view, setView] = useState<'day' | 'month'>('day')

  useEffect(() => {
    api.get<MetricsResult>('/admin/metrics').then(setMetrics).catch(() => setMetrics(null))
  }, [])

  if (!metrics) {
    return <p className="text-stone-500">Cargando métricas...</p>
  }

  const daily = metrics.daily_sales || []
  const monthly = metrics.monthly_sales || []
  const data = view === 'day' ? daily : monthly
  const maxVal = Math.max(...data.map((d) => d.total), 1)

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <p className="text-sm font-medium text-stone-500">Ventas totales (últimos 12 meses)</p>
          <p className="mt-1 text-2xl font-bold text-stone-900">
            ${metrics.total_revenue.toLocaleString('es-AR')}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <p className="text-sm font-medium text-stone-500">Cantidad de órdenes</p>
          <p className="mt-1 text-2xl font-bold text-stone-900">{metrics.order_count}</p>
        </div>
      </div>
      <div className="mt-8 rounded-xl border border-stone-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-stone-800">Ventas</h2>
          <div className="flex rounded-lg border border-stone-200 p-0.5">
            <button
              type="button"
              onClick={() => setView('day')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === 'day' ? 'bg-amber-100 text-amber-800' : 'text-stone-600'
              }`}
            >
              Último mes (día a día)
            </button>
            <button
              type="button"
              onClick={() => setView('month')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === 'month' ? 'bg-amber-100 text-amber-800' : 'text-stone-600'
              }`}
            >
              Últimos 12 meses
            </button>
          </div>
        </div>
        {data.length === 0 ? (
          <p className="text-stone-500">No hay datos para mostrar.</p>
        ) : (
          <div className="flex items-end gap-1 overflow-x-auto pb-4" style={{ minHeight: 220 }}>
            {data.map((d) => {
              const key = 'date' in d ? d.date : d.year_month
              const label = 'date' in d ? d.date.slice(5) : d.year_month
              const height = (d.total / maxVal) * 100
              return (
                <div
                  key={key}
                  className="flex min-w-[32px] flex-1 flex-col items-center gap-1"
                  title={`${label}: $${d.total.toLocaleString('es-AR')} (${d.count} órdenes)`}
                >
                  <span className="text-xs font-medium text-stone-700">
                    ${d.total.toLocaleString('es-AR')}
                  </span>
                  <div
                    className="w-full rounded-t bg-amber-400 transition hover:bg-amber-500"
                    style={{ height: `${Math.max(height, 4)}px` }}
                  />
                  <span className="text-xs text-stone-500">{label}</span>
                  <span className="text-xs text-stone-400">{d.count} ord.</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
