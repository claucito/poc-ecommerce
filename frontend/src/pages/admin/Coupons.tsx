import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api, type Coupon } from '../../api/client'

function scopeLabel(c: Coupon) {
  if (c.scope === 'cart') return 'Carrito'
  if (c.scope === 'product') return '1 producto'
  if (c.scope === 'products') return `${c.product_ids?.length ?? 0} productos`
  if (c.scope === 'categories') return `${c.category_ids?.length ?? 0} categorías`
  return c.scope
}

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([])

  useEffect(() => {
    load()
  }, [])

  function load() {
    api.get<Coupon[]>('/admin/coupons').then((data) => setCoupons(Array.isArray(data) ? data : [])).catch(() => setCoupons([]))
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este cupón?')) return
    try {
      await api.delete(`/admin/coupons/${id}`)
      load()
    } catch {
      // error
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Cupones de descuento</h1>
        <Link
          to="/admin/cupones/nuevo"
          className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
        >
          Nuevo cupón
        </Link>
      </div>
      <p className="mt-1 text-sm text-stone-500">
        Tres tipos de alcance: carrito, lista de productos o categorías. Podés marcar si el cupón es acumulable con otro.
      </p>

      <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full">
          <thead className="border-b border-stone-200 bg-stone-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Código</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Tipo</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Valor</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Alcance</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Acumulable</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Usos</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Vigencia</th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-stone-700">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {(coupons ?? []).map((c) => (
              <tr key={c.id} className="hover:bg-stone-50/50">
                <td className="px-4 py-3 font-medium text-stone-800">{c.code}</td>
                <td className="px-4 py-3 text-sm text-stone-600">
                  {c.type === 'percentage' ? '%' : '$'}
                </td>
                <td className="px-4 py-3 text-sm text-stone-600">
                  {c.type === 'percentage' ? `${c.value}%` : `$${c.value}`}
                </td>
                <td className="px-4 py-3 text-sm text-stone-600">{scopeLabel(c)}</td>
                <td className="px-4 py-3 text-sm text-stone-600">
                  {c.stackable ? 'Sí' : 'No'}
                </td>
                <td className="px-4 py-3 text-sm text-stone-600">
                  {c.usage_count}
                  {c.max_uses > 0 ? ` / ${c.max_uses}` : ' (ilimitado)'}
                </td>
                <td className="max-w-[180px] truncate px-4 py-3 text-sm text-stone-500">
                  {new Date(c.valid_from).toLocaleDateString('es-AR')} –{' '}
                  {new Date(c.valid_until).toLocaleDateString('es-AR')}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/admin/cupones/${c.id}`}
                    className="mr-2 text-amber-600 hover:underline"
                  >
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="text-red-600 hover:underline"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {coupons.length === 0 && (
          <p className="p-6 text-center text-stone-500">
            No hay cupones. Creá uno con el botón «Nuevo cupón».
          </p>
        )}
      </div>
    </div>
  )
}
