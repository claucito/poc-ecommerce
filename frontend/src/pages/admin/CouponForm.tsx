import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { api, type Coupon, type Product, type Category } from '../../api/client'

type ScopeOption = 'cart' | 'products' | 'categories'

const defaultForm = {
  code: '',
  type: 'percentage' as 'fixed' | 'percentage',
  value: 20,
  scope: 'cart' as ScopeOption,
  product_ids: [] as number[],
  category_ids: [] as number[],
  active: true,
  stackable: false,
  min_order_amount: 0,
  max_discount_amount: 0,
  max_uses: 0,
  valid_from: '',
  valid_until: '',
}

function toDateInput(t: string) {
  if (!t) return ''
  const d = new Date(t)
  return d.toISOString().slice(0, 16)
}

function fromDateInput(s: string) {
  if (!s) return new Date().toISOString()
  return new Date(s).toISOString()
}

function toggleId(arr: number[], id: number): number[] {
  if (arr.includes(id)) return arr.filter((x) => x !== id)
  return [...arr, id]
}

export default function AdminCouponForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'nuevo' || !id
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [productSearch, setProductSearch] = useState('')
  const [categorySearch, setCategorySearch] = useState('')
  const [form, setForm] = useState(defaultForm)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(!isNew)
  const [error, setError] = useState('')

  const productList = products ?? []
  const categoryList = categories ?? []
  const filteredProducts = productSearch.trim()
    ? productList.filter(
        (p) =>
          p.name.toLowerCase().includes(productSearch.trim().toLowerCase()) ||
          String(p.id).includes(productSearch.trim())
      )
    : productList
  const filteredCategories = categorySearch.trim()
    ? categoryList.filter(
        (cat) =>
          cat.name.toLowerCase().includes(categorySearch.trim().toLowerCase()) ||
          String(cat.id).includes(categorySearch.trim())
      )
    : categoryList

  useEffect(() => {
    api.get<Product[]>('/admin/products').then((data) => setProducts(Array.isArray(data) ? data : [])).catch(() => setProducts([]))
    api.get<Category[]>('/admin/categories').then((data) => setCategories(Array.isArray(data) ? data : [])).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (isNew) {
      const from = new Date()
      const until = new Date()
      until.setFullYear(until.getFullYear() + 1)
      setForm((f) => ({
        ...f,
        valid_from: toDateInput(from.toISOString()),
        valid_until: toDateInput(until.toISOString()),
      }))
      setLoading(false)
      return
    }
    const numId = parseInt(id!, 10)
    if (Number.isNaN(numId)) {
      setLoading(false)
      return
    }
    api
      .get<Coupon>(`/admin/coupons/${numId}`)
      .then((c) => {
        const scope: ScopeOption =
          c.scope === 'product' ? 'products' : (c.scope as ScopeOption)
        const productIds =
          c.scope === 'product' && c.product_id != null
            ? [c.product_id]
            : c.product_ids ?? []
        setForm({
          code: c.code,
          type: c.type,
          value: c.value,
          scope,
          product_ids: productIds,
          category_ids: c.category_ids ?? [],
          active: c.active,
          stackable: c.stackable ?? false,
          min_order_amount: c.min_order_amount ?? 0,
          max_discount_amount: c.max_discount_amount ?? 0,
          max_uses: c.max_uses ?? 0,
          valid_from: toDateInput(c.valid_from),
          valid_until: toDateInput(c.valid_until),
        })
      })
      .catch(() => setError('No se pudo cargar el cupón'))
      .finally(() => setLoading(false))
  }, [id, isNew])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const scope =
        form.scope === 'cart'
          ? 'cart'
          : form.scope === 'products'
            ? 'products'
            : 'categories'
      const body = {
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: form.value,
        scope,
        product_id: null as number | null,
        product_ids: scope === 'products' ? form.product_ids : [],
        category_ids: scope === 'categories' ? form.category_ids : [],
        active: form.active,
        stackable: form.stackable,
        min_order_amount: form.min_order_amount,
        max_discount_amount: form.max_discount_amount,
        max_uses: form.max_uses,
        valid_from: fromDateInput(form.valid_from),
        valid_until: fromDateInput(form.valid_until),
      }
      if (isNew) {
        await api.post('/admin/coupons', body)
      } else {
        await api.put(`/admin/coupons/${id}`, { ...body, id: parseInt(id!, 10) })
      }
      navigate('/admin/cupones')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="py-8 text-center text-stone-500">Cargando cupón...</div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 text-sm text-stone-500">
        <Link to="/admin/cupones" className="hover:text-amber-600">
          Cupones
        </Link>
        <span>/</span>
        <span className="text-stone-700">
          {isNew ? 'Nuevo cupón' : 'Editar cupón'}
        </span>
      </div>
      <h1 className="text-2xl font-bold text-stone-800">
        {isNew ? 'Nuevo cupón' : 'Editar cupón'}
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 rounded-xl border border-stone-200 bg-white p-6">
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Código</label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="VERANO20"
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Tipo</label>
            <select
              value={form.type}
              onChange={(e) =>
                setForm((f) => ({ ...f, type: e.target.value as 'fixed' | 'percentage' }))
              }
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            >
              <option value="percentage">Porcentaje (%)</option>
              <option value="fixed">Monto fijo ($)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              {form.type === 'percentage' ? 'Porcentaje (0-100)' : 'Monto ($)'}
            </label>
            <input
              type="number"
              required
              min={0}
              step={form.type === 'percentage' ? 1 : 0.01}
              max={form.type === 'percentage' ? 100 : undefined}
              value={form.value}
              onChange={(e) =>
                setForm((f) => ({ ...f, value: parseFloat(e.target.value) || 0 }))
              }
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Alcance</label>
            <select
              value={form.scope}
              onChange={(e) =>
                setForm((f) => ({ ...f, scope: e.target.value as ScopeOption }))
              }
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            >
              <option value="cart">% o monto fijo en el carrito</option>
              <option value="products">Lista de productos</option>
              <option value="categories">Lista de categorías</option>
            </select>
          </div>
          {form.scope === 'products' && (
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-stone-700">
                Productos (seleccioná varios)
              </label>
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Buscar por nombre o ID..."
                className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm placeholder:text-stone-400"
              />
              <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-stone-200 bg-stone-50 p-3">
                {filteredProducts.length === 0 ? (
                  <p className="py-2 text-sm text-stone-500">
                    {productSearch.trim() ? 'Ningún producto coincide con la búsqueda.' : 'Cargando productos...'}
                  </p>
                ) : (
                  (filteredProducts ?? []).map((p) => (
                    <label key={p.id} className="flex cursor-pointer items-center gap-2 py-1">
                      <input
                        type="checkbox"
                        checked={form.product_ids.includes(p.id)}
                        onChange={() =>
                          setForm((f) => ({
                            ...f,
                            product_ids: toggleId(f.product_ids, p.id),
                          }))
                        }
                        className="h-4 w-4 rounded border-stone-300"
                      />
                      <span className="text-sm text-stone-700">
                        {p.name} <span className="text-stone-400">(ID {p.id})</span>
                      </span>
                    </label>
                  ))
                )}
              </div>
              {form.product_ids.length > 0 && (
                <p className="mt-1 text-xs text-stone-500">
                  {form.product_ids.length} producto(s) seleccionado(s)
                </p>
              )}
            </div>
          )}
          {form.scope === 'categories' && (
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-stone-700">
                Categorías (seleccioná varias)
              </label>
              <input
                type="text"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Buscar por nombre o ID..."
                className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm placeholder:text-stone-400"
              />
              <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-stone-200 bg-stone-50 p-3">
                {filteredCategories.length === 0 ? (
                  <p className="py-2 text-sm text-stone-500">
                    {categorySearch.trim() ? 'Ninguna categoría coincide con la búsqueda.' : 'Cargando categorías...'}
                  </p>
                ) : (
                  (filteredCategories ?? []).map((cat) => (
                    <label key={cat.id} className="flex cursor-pointer items-center gap-2 py-1">
                      <input
                        type="checkbox"
                        checked={form.category_ids.includes(cat.id)}
                        onChange={() =>
                          setForm((f) => ({
                            ...f,
                            category_ids: toggleId(f.category_ids, cat.id),
                          }))
                        }
                        className="h-4 w-4 rounded border-stone-300"
                      />
                      <span className="text-sm text-stone-700">
                        {cat.name} <span className="text-stone-400">(ID {cat.id})</span>
                      </span>
                    </label>
                  ))
                )}
              </div>
              {form.category_ids.length > 0 && (
                <p className="mt-1 text-xs text-stone-500">
                  {form.category_ids.length} categoría(s) seleccionada(s)
                </p>
              )}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Monto mínimo de compra ($)
            </label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={form.min_order_amount || ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  min_order_amount: parseFloat(e.target.value) || 0,
                }))
              }
              placeholder="0 = no exige mínimo"
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
            <p className="mt-0.5 text-xs text-stone-500">0 = no exige monto mínimo</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Tope máximo de descuento ($)
            </label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={form.max_discount_amount || ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  max_discount_amount: parseFloat(e.target.value) || 0,
                }))
              }
              placeholder="0 = sin tope"
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
            <p className="mt-0.5 text-xs text-stone-500">0 = sin tope (ej. 20% sin límite)</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Límite de usos (0 = ilimitado)
            </label>
            <input
              type="number"
              min={0}
              value={form.max_uses}
              onChange={(e) =>
                setForm((f) => ({ ...f, max_uses: parseInt(e.target.value, 10) || 0 }))
              }
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                className="h-4 w-4 rounded border-stone-300"
              />
              <span className="text-sm font-medium text-stone-700">Activo</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.stackable}
                onChange={(e) => setForm((f) => ({ ...f, stackable: e.target.checked }))}
                className="h-4 w-4 rounded border-stone-300"
              />
              <span className="text-sm font-medium text-stone-700">
                Acumulable con otro cupón
              </span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Válido desde</label>
            <input
              type="datetime-local"
              required
              value={form.valid_from}
              onChange={(e) => setForm((f) => ({ ...f, valid_from: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Válido hasta</label>
            <input
              type="datetime-local"
              required
              value={form.valid_until}
              onChange={(e) => setForm((f) => ({ ...f, valid_until: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
        </div>
        <div className="mt-6 flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600 disabled:opacity-50"
          >
            {isNew ? 'Crear' : 'Guardar'}
          </button>
          <Link
            to="/admin/cupones"
            className="rounded-lg border border-stone-300 px-4 py-2 text-stone-700 hover:bg-stone-50"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  )
}
