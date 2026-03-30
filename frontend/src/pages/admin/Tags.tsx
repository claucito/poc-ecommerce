import { useState, useEffect } from 'react'
import { api, type Tag } from '../../api/client'

function slugFromName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

export default function AdminTags() {
  const [tags, setTags] = useState<Tag[]>([])
  const [editing, setEditing] = useState<Tag | null>(null)
  const [form, setForm] = useState({ name: '', slug: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    load()
  }, [])

  function load() {
    api.get<Tag[]>('/admin/tags').then((data) => setTags(Array.isArray(data) ? data : [])).catch(() => setTags([]))
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', slug: '' })
  }

  const openEdit = (t: Tag) => {
    setEditing(t)
    setForm({ name: t.name, slug: t.slug })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/admin/tags/${editing.id}`, { ...form, id: editing.id })
      } else {
        await api.post('/admin/tags', form)
      }
      load()
      setEditing(null)
      setForm({ name: '', slug: '' })
    } catch {
      // error
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este tag?')) return
    try {
      await api.delete(`/admin/tags/${id}`)
      load()
    } catch {
      // error
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Tags</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
        >
          Nuevo tag
        </button>
      </div>
      <p className="mt-1 text-sm text-stone-500">
        Los tags permiten etiquetar productos (ej. oferta, nuevo, destacado) para filtrar o destacar en la tienda.
      </p>

      {(editing || (!editing && form.name)) && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-xl border border-stone-200 bg-white p-6"
        >
          <h2 className="font-semibold text-stone-800">
            {editing ? 'Editar tag' : 'Nuevo tag'}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-stone-700">Nombre</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
                    slug: editing ? f.slug : slugFromName(e.target.value),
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
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setForm({ name: '', slug: '' })
              }}
              className="rounded-lg border border-stone-300 px-4 py-2 text-stone-600 hover:bg-stone-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse rounded-xl border border-stone-200 bg-white">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Slug</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(tags ?? []).map((t) => (
              <tr key={t.id} className="border-b border-stone-100 hover:bg-stone-50">
                <td className="px-4 py-3 text-sm">{t.id}</td>
                <td className="px-4 py-3 font-medium text-stone-800">{t.name}</td>
                <td className="px-4 py-3 text-sm text-stone-500">{t.slug}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    className="mr-2 text-amber-600 hover:underline"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
                    className="text-red-600 hover:underline"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
