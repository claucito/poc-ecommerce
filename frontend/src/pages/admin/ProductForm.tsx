import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { api, type Product, type Category, type Tag } from '../../api/client'

function slugFromName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

/** Agrupa categorías en árbol para mostrar en selector (solo hojas y raíces sin hijos opcional) */
function categoryOptions(categories: Category[], parentId: number | null = null, depth = 0): { id: number; label: string }[] {
  const prefix = '— '.repeat(depth)
  return categories
    .filter((c) => (c.parent_id ?? null) === parentId)
    .flatMap((c) => [
      { id: c.id, label: prefix + (c.menu_name || c.name) },
      ...categoryOptions(categories, c.id, depth + 1),
    ])
}

export default function AdminProductForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'nuevo' || !id
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    category_id: 0,
    price: 0,
    discount_type: '' as '' | 'fixed' | 'percentage',
    discount_value: 0,
    stock: 0,
    images: [] as string[],
    active: true,
    featured: false,
    is_new: false,
    tag_ids: [] as number[],
  })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(!isNew)

  useEffect(() => {
    api.get<Category[]>('/admin/categories').then((data) => setCategories(Array.isArray(data) ? data : [])).catch(() => setCategories([]))
    api.get<Tag[]>('/admin/tags').then((data) => setTags(Array.isArray(data) ? data : [])).catch(() => setTags([]))
  }, [])

  useEffect(() => {
    if (!isNew && id) {
      api
        .get<Product>(`/admin/products/${id}`)
        .then((p) => {
          setForm({
            name: p.name,
            slug: p.slug,
            description: p.description || '',
            category_id: p.category_id,
            price: p.price,
            discount_type: (p.discount_type as '' | 'fixed' | 'percentage') || '',
            discount_value: p.discount_value ?? 0,
            stock: p.stock,
            images: p.images?.length ? p.images : (p.image_url ? [p.image_url] : []),
            active: p.active,
            featured: p.featured,
            is_new: p.is_new,
            tag_ids: p.tags?.map((t) => t.id) ?? [],
          })
        })
        .catch(() => navigate('/admin/productos'))
        .finally(() => setLoading(false))
    }
  }, [id, isNew, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const body = {
        ...form,
        image_url: form.images[0] ?? '',
        category_id: form.category_id || ((categories ?? [])[0]?.id ?? 0),
        tag_ids: form.tag_ids,
      }
      if (isNew) {
        const created = await api.post<Product>('/admin/products', body)
        navigate(`/admin/productos/${created.id}`, { replace: true })
      } else {
        await api.put(`/admin/products/${id}`, { ...body, id: Number(id) })
        navigate('/admin/productos')
      }
    } catch {
      // error
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="text-stone-500">Cargando...</div>

  return (
    <div>
      <div className="mb-4">
        <Link to="/admin/productos" className="text-sm font-medium text-amber-600 hover:text-amber-700">
          ← Volver al listado
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-stone-800">
        {isNew ? 'Nuevo producto' : 'Editar producto'}
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 rounded-xl border border-stone-200 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Nombre *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  name: e.target.value,
                  slug: isNew ? slugFromName(e.target.value) : f.slug,
                }))
              }
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Slug</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Categoría *</label>
            <select
              required
              value={form.category_id}
              onChange={(e) => setForm((f) => ({ ...f, category_id: Number(e.target.value) }))}
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            >
              <option value={0}>Elegir...</option>
              {categoryOptions(categories ?? []).map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Tags</label>
            <div className="mt-1 max-h-48 overflow-y-auto rounded-lg border border-stone-200 bg-stone-50/50 p-2">
              {(!tags || tags.length === 0) ? (
                <span className="block py-2 text-sm text-stone-500">No hay tags. Crealos en Admin → Gestión → Tags.</span>
              ) : (
                <ul className="space-y-1">
                  {(tags ?? []).map((tag) => (
                    <li key={tag.id}>
                      <label className="flex cursor-pointer items-center gap-3 rounded px-2 py-1.5 text-sm hover:bg-white">
                        <input
                          type="checkbox"
                          checked={form.tag_ids.includes(tag.id)}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              tag_ids: e.target.checked
                                ? [...f.tag_ids, tag.id]
                                : f.tag_ids.filter((id) => id !== tag.id),
                            }))
                          }
                          className="h-4 w-4 rounded border-stone-300 text-amber-600"
                        />
                        <span className="text-stone-700">{tag.name}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Precio *</label>
            <input
              type="number"
              step="0.01"
              min={0}
              required
              value={form.price || ''}
              onChange={(e) => setForm((f) => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Stock *</label>
            <input
              type="number"
              min={0}
              required
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: parseInt(e.target.value, 10) || 0 }))}
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-stone-700">Imágenes (la primera se usa en listados)</label>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <label className="cursor-pointer rounded-lg border border-stone-300 bg-stone-50 px-4 py-2 text-sm hover:bg-stone-100">
                Subir desde PC
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setUploading(true)
                    try {
                      const { url } = await api.uploadImage(file)
                      setForm((f) => ({ ...f, images: [...f.images, url] }))
                    } catch {
                      // error
                    } finally {
                      setUploading(false)
                      e.target.value = ''
                    }
                  }}
                />
              </label>
              {uploading && <span className="text-sm text-stone-500">Subiendo...</span>}
            </div>
            <div className="mt-2 space-y-2">
              {form.images.map((url, i) => (
                <div key={`${url}-${i}`} className="flex items-center gap-2">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded border border-stone-200 bg-stone-50">
                    <img src={url} alt="" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '' }} />
                  </div>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        images: f.images.map((u, j) => (j === i ? e.target.value : u)),
                      }))
                    }
                    className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                    className="shrink-0 rounded border border-stone-300 px-2 py-1 text-sm text-stone-600 hover:bg-stone-100"
                  >
                    Quitar
                  </button>
                </div>
              ))}
            </div>
            <input
              type="url"
              placeholder="Agregar URL de imagen y presionar Enter"
              className="mt-2 w-full rounded-lg border border-stone-300 px-4 py-2"
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                e.preventDefault()
                const url = (e.target as HTMLInputElement).value.trim()
                if (url) {
                  setForm((f) => ({ ...f, images: [...f.images, url] }))
                  ;(e.target as HTMLInputElement).value = ''
                }
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Descuento</label>
            <select
              value={form.discount_type}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  discount_type: e.target.value as '' | 'fixed' | 'percentage',
                }))
              }
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            >
              <option value="">Sin descuento</option>
              <option value="fixed">Monto fijo</option>
              <option value="percentage">Porcentaje</option>
            </select>
          </div>
          {(form.discount_type === 'fixed' || form.discount_type === 'percentage') && (
            <div>
              <label className="block text-sm font-medium text-stone-700">
                Valor ({form.discount_type === 'percentage' ? '%' : 'monto'})
              </label>
              <input
                type="number"
                min={0}
                step={form.discount_type === 'percentage' ? 0.1 : 0.01}
                value={form.discount_value || ''}
                onChange={(e) =>
                  setForm((f) => ({ ...f, discount_value: parseFloat(e.target.value) || 0 }))
                }
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-stone-700">Descripción</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
            />
          </div>
          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                className="h-4 w-4 rounded border-stone-300 text-amber-600"
              />
              <span className="text-sm text-stone-700">Activo</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                className="h-4 w-4 rounded border-stone-300 text-amber-600"
              />
              <span className="text-sm text-stone-700">Destacado</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_new}
                onChange={(e) => setForm((f) => ({ ...f, is_new: e.target.checked }))}
                className="h-4 w-4 rounded border-stone-300 text-amber-600"
              />
              <span className="text-sm text-stone-700">Novedad</span>
            </label>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600 disabled:opacity-50"
          >
            {saving ? 'Guardando...' : isNew ? 'Crear producto' : 'Guardar cambios'}
          </button>
          <Link
            to="/admin/productos"
            className="rounded-lg border border-stone-300 px-4 py-2 text-stone-600 hover:bg-stone-50"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  )
}
