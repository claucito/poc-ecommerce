import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { api, API, type Product, type Category } from '../../api/client'

type ImportResult = { created: number; errors: string[] }
type ProductsResponse = { items: Product[]; total: number }

const PAGE_SIZES = [10, 25, 50, 100] as const

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [categories, setCategories] = useState<Category[]>([])
  const [filterCat, setFilterCat] = useState('')
  const [search, setSearch] = useState('')
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [importing, setImporting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    api.get<Category[]>('/admin/categories').then((data) => setCategories(Array.isArray(data) ? data : [])).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('limit', String(pageSize))
    params.set('offset', String((page - 1) * pageSize))
    if (filterCat) params.set('category_id', filterCat)
    if (search.trim()) params.set('search', search.trim())
    api
      .get<ProductsResponse>(`/admin/products?${params.toString()}`)
      .then((data) => {
        setProducts(Array.isArray(data?.items) ? data.items : [])
        setTotal(typeof data?.total === 'number' ? data.total : 0)
      })
      .catch(() => {
        setProducts([])
        setTotal(0)
      })
  }, [page, pageSize, filterCat, search])

  const handleImportCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    setImportResult(null)
    try {
      const form = new FormData()
      form.append('file', file)
      const token = localStorage.getItem('admin_token')
      const res = await fetch(API + '/admin/products/import', {
        method: 'POST',
        body: form,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      const data: ImportResult = await res.json()
      if (!res.ok) throw new Error(JSON.stringify(data))
      setImportResult(data)
      setPage(1)
      const params = new URLSearchParams()
      params.set('limit', String(pageSize))
      params.set('offset', '0')
      if (filterCat) params.set('category_id', filterCat)
      if (search.trim()) params.set('search', search.trim())
      api.get<ProductsResponse>(`/admin/products?${params.toString()}`).then((data) => {
        setProducts(Array.isArray(data?.items) ? data.items : [])
        setTotal(typeof data?.total === 'number' ? data.total : 0)
      }).catch(() => { setProducts([]); setTotal(0) })
    } catch (err) {
      setImportResult({ created: 0, errors: [err instanceof Error ? err.message : 'Error al importar'] })
    } finally {
      setImporting(false)
      e.target.value = ''
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-stone-800">Productos</h1>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleImportCSV}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          >
            {importing ? 'Importando...' : 'Importar CSV'}
          </button>
          <Link
            to="/admin/productos/nuevo"
            className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
          >
            Nuevo producto
          </Link>
        </div>
      </div>
      {importResult && (
        <div className="mt-4 rounded-lg border border-stone-200 bg-stone-50 p-3 text-sm">
          <p className="font-medium text-stone-800">
            Importación: {importResult.created} producto(s) creado(s).
          </p>
          {importResult.errors.length > 0 && (
            <ul className="mt-1 list-inside list-disc text-amber-800">
              {importResult.errors.slice(0, 10).map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
              {importResult.errors.length > 10 && (
                <li>… y {importResult.errors.length - 10} más</li>
              )}
            </ul>
          )}
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <input
          type="search"
          placeholder="Buscar por nombre o slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-[220px] rounded-lg border border-stone-300 px-4 py-2 text-sm"
        />
        <select
          value={filterCat}
          onChange={(e) => { setFilterCat(e.target.value); setPage(1); }}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm"
        >
          <option value="">Todas las categorías</option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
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
        {(products ?? []).length === 0 && (filterCat || search.trim()) && (
          <p className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-6 text-center text-stone-600">
            No hay productos que coincidan con el filtro.
          </p>
        )}
        <table className="w-full border-collapse rounded-xl border border-stone-200 bg-white">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Precio</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Stock</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Activo</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Destacado</th>
            </tr>
          </thead>
          <tbody>
            {(products ?? []).map((p) => (
              <tr key={p.id} className="border-b border-stone-100 hover:bg-stone-50">
                <td className="px-4 py-3 text-sm text-stone-600">{p.id}</td>
                <td className="px-4 py-3">
                  <Link
                    to={`/admin/productos/${p.id}`}
                    className="font-medium text-amber-600 hover:underline"
                  >
                    {p.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-sm">${p.price.toLocaleString('es-AR')}</td>
                <td className="px-4 py-3 text-sm">{p.stock}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${
                      p.active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {p.active ? 'Sí' : 'No'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {p.featured ? (
                    <span className="text-amber-600">★</span>
                  ) : (
                    <span className="text-stone-300">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {Math.ceil(total / pageSize) > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-stone-500">
            {total} producto(s) · Página {page} de {Math.max(1, Math.ceil(total / pageSize))}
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
              disabled={page >= Math.ceil(total / pageSize)}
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
