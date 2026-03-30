import { useState, useEffect } from 'react'
import { api, type Category } from '../../api/client'

type CategoryTree = Category & { children: CategoryTree[] }

function buildTree(categories: Category[], parentId: number | null = null): CategoryTree[] {
  return categories
    .filter((c) => (c.parent_id ?? null) === parentId)
    .map((c) => ({
      ...c,
      children: buildTree(categories, c.id),
    }))
}

function slugFromName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [selected, setSelected] = useState<Category | null>(null)
  const [form, setForm] = useState({
    name: '',
    menu_name: '',
    slug: '',
    description: '',
    active: true,
    parent_id: null as number | null,
    meta_title: '',
    meta_description: '',
    description_extended: '',
  })
  const [saving, setSaving] = useState(false)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (selected) {
      setForm({
        name: selected.name,
        menu_name: selected.menu_name ?? selected.name,
        slug: selected.slug,
        description: selected.description ?? '',
        active: selected.active ?? true,
        parent_id: selected.parent_id ?? null,
        meta_title: selected.meta_title ?? '',
        meta_description: selected.meta_description ?? '',
        description_extended: selected.description_extended ?? '',
      })
      setCreating(false)
    }
  }, [selected])

  function load() {
    api
      .get<Category[]>('/admin/categories')
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]))
  }

  const tree = buildTree(categories)

  const openCreate = (parentId: number | null = null) => {
    setSelected(null)
    setCreating(true)
    setForm({
      name: '',
      menu_name: '',
      slug: '',
      description: '',
      active: true,
      parent_id: parentId,
      meta_title: '',
      meta_description: '',
      description_extended: '',
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const body = {
        name: form.name,
        menu_name: form.menu_name || form.name,
        slug: form.slug || slugFromName(form.name),
        description: form.description,
        active: form.active,
        parent_id: form.parent_id,
        meta_title: form.meta_title,
        meta_description: form.meta_description,
        description_extended: form.description_extended,
      }
      if (creating) {
        await api.post('/admin/categories', body)
      } else if (selected) {
        await api.put(`/admin/categories/${selected.id}`, { ...body, id: selected.id })
      }
      load()
      setCreating(false)
      setSelected(null)
    } catch {
      // error
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar esta categoría? Las subcategorías quedarán sin padre.')) return
    try {
      await api.delete(`/admin/categories/${id}`)
      load()
      if (selected?.id === id) setSelected(null)
    } catch {
      // error
    }
  }

  const parentOptions = categories.filter((c) => !selected || c.id !== selected.id)

  function renderNode(node: CategoryTree, depth: number) {
    return (
      <div key={node.id} className="ml-4" style={{ marginLeft: depth * 16 }}>
        <div className="flex items-center justify-between gap-2 rounded-lg py-1.5 pr-2 hover:bg-stone-50">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className={`cursor-pointer truncate text-sm ${selected?.id === node.id ? 'font-semibold text-amber-700' : 'text-stone-700'}`}
              onClick={() => { setSelected(node); setCreating(false) }}
            >
              {node.id} - {node.menu_name || node.name} - {node.active ? 'Activa' : 'Inactiva'}
            </span>
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: node.active ? '#22c55e' : '#ef4444' }}
              title={node.active ? 'Activa' : 'Inactiva'}
            />
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              type="button"
              onClick={() => { setSelected(node); setCreating(false) }}
              className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600"
              title="Editar"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => openCreate(node.id)}
              className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-amber-600"
              title="Nueva subcategoría"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>
        {node.children.length > 0 && node.children.map((child) => renderNode(child, depth + 1))}
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Categorías</h1>
        <button
          type="button"
          onClick={() => openCreate(null)}
          className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
        >
          Nueva categoría raíz
        </button>
      </div>

      <div className="mt-6 flex gap-6">
        {/* Árbol de categorías */}
        <div className="w-80 shrink-0 rounded-xl border border-stone-200 bg-white p-4">
          <h2 className="mb-3 font-semibold text-stone-800">Árbol de categorías</h2>
          {tree.length === 0 ? (
            <p className="text-sm text-stone-500">No hay categorías. Crea una desde el botón superior.</p>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto">
              {tree.map((node) => renderNode(node, 0))}
            </div>
          )}
        </div>

        {/* Editar categoría / SEO */}
        <div className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-semibold text-stone-800">
            {creating ? 'Nueva categoría' : selected ? 'Editar categoría' : 'Seleccione una categoría'}
          </h2>
          {(selected || creating) && (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="flex flex-wrap gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700">Estado</label>
                  <select
                    value={form.active ? 'activa' : 'inactiva'}
                    onChange={(e) => setForm((f) => ({ ...f, active: e.target.value === 'activa' }))}
                    className="mt-1 rounded-lg border border-stone-300 px-4 py-2"
                  >
                    <option value="activa">Activa</option>
                    <option value="inactiva">Inactiva</option>
                  </select>
                </div>
                <div className="min-w-[200px] flex-1">
                  <label className="block text-sm font-medium text-stone-700">Categoría madre</label>
                  <select
                    value={form.parent_id ?? ''}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        parent_id: e.target.value === '' ? null : Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
                  >
                    <option value="">— Sin padre (raíz) —</option>
                    {parentOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        [{c.id}] {c.menu_name || c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700">Nombre en menú</label>
                <input
                  type="text"
                  value={form.menu_name}
                  onChange={(e) => setForm((f) => ({ ...f, menu_name: e.target.value }))}
                  placeholder="Ej: Tablets"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700">Nombre largo</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      name: e.target.value,
                      slug: f.slug || slugFromName(e.target.value),
                    }))
                  }
                  placeholder="Ej: Tablets"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700">Título meta (SEO)</label>
                <input
                  type="text"
                  value={form.meta_title}
                  onChange={(e) => setForm((f) => ({ ...f, meta_title: e.target.value }))}
                  placeholder="Ej: Tablets, al mejor precio | Mi Tienda"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700">Friendly URL (slug)</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="tablets"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
                />
                <p className="mt-0.5 text-xs text-stone-500">
                  Sin espacios; solo letras, números y guiones.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700">Descripción</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700">Descripción meta (SEO)</label>
                <textarea
                  value={form.meta_description}
                  onChange={(e) => setForm((f) => ({ ...f, meta_description: e.target.value }))}
                  rows={2}
                  placeholder="Resumen corto para buscadores"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700">Descripción ampliada</label>
                <textarea
                  value={form.description_extended}
                  onChange={(e) => setForm((f) => ({ ...f, description_extended: e.target.value }))}
                  rows={4}
                  placeholder="Texto largo para la página de la categoría"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600 disabled:opacity-50"
                >
                  {saving ? 'Guardando...' : 'Guardar'}
                </button>
                {!creating && selected && (
                  <button
                    type="button"
                    onClick={() => handleDelete(selected.id)}
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-red-700 hover:bg-red-100"
                  >
                    Eliminar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { setCreating(false); setSelected(null) }}
                  className="rounded-lg border border-stone-300 px-4 py-2 text-stone-600 hover:bg-stone-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
          {!selected && !creating && (
            <p className="mt-4 text-sm text-stone-500">
              Seleccione una categoría del árbol para editar o agregar datos SEO.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
