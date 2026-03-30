import { useState, useEffect } from 'react'
import { api, type Banner } from '../../api/client'

export default function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [editing, setEditing] = useState<Banner | null>(null)
  const [form, setForm] = useState({ image_url: '', link: '', sort_order: 0 })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    load()
  }, [])

  function load() {
    api.get<Banner[]>('/admin/banners').then((data) => setBanners(Array.isArray(data) ? data : [])).catch(() => setBanners([]))
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ image_url: '', link: '', sort_order: (banners ?? []).length })
  }

  const openEdit = (b: Banner) => {
    setEditing(b)
    setForm({ image_url: b.image_url, link: b.link || '', sort_order: b.sort_order ?? 0 })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/admin/banners/${editing.id}`, {
          ...form,
          id: editing.id,
        })
      } else {
        await api.post('/admin/banners', form)
      }
      load()
      setEditing(null)
      setForm({ image_url: '', link: '', sort_order: 0 })
    } catch {
      // show error in UI if needed
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este banner?')) return
    try {
      await api.delete(`/admin/banners/${id}`)
      load()
    } catch {
      // error
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Banners del carrusel</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
        >
          Nuevo banner
        </button>
      </div>
      <p className="mt-1 text-sm text-stone-500">
        Las imágenes del carrusel de la página principal se gestionan aquí.
      </p>

      {(editing || (!editing && form.image_url)) && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-xl border border-stone-200 bg-white p-6"
        >
          <h2 className="font-semibold text-stone-800">
            {editing ? 'Editar banner' : 'Nuevo banner'}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-stone-700">URL de la imagen</label>
              <input
                type="url"
                required
                value={form.image_url}
                onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
                placeholder="https://..."
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
              {form.image_url && (
                <div className="mt-2 h-24 w-full overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
                  <img
                    src={form.image_url}
                    alt="Vista previa"
                    className="h-full w-full object-contain"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">Enlace (opcional)</label>
              <input
                type="url"
                value={form.link}
                onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                placeholder="https://..."
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">Orden</label>
              <input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sort_order: parseInt(e.target.value, 10) || 0 }))
                }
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
              {editing ? 'Guardar' : 'Crear'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setForm({ image_url: '', link: '', sort_order: 0 })
              }}
              className="rounded-lg border border-stone-300 px-4 py-2 text-stone-700 hover:bg-stone-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-hidden rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full">
          <thead className="border-b border-stone-200 bg-stone-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Imagen</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Enlace</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Orden</th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-stone-700">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {(banners ?? []).map((b) => (
              <tr key={b.id} className="hover:bg-stone-50/50">
                <td className="px-4 py-3">
                  <div className="h-14 w-24 overflow-hidden rounded border border-stone-200">
                    <img
                      src={b.image_url}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).src = ''
                        ;(e.target as HTMLImageElement).alt = 'Sin imagen'
                      }}
                    />
                  </div>
                </td>
                <td className="max-w-[200px] truncate px-4 py-3 text-sm text-stone-600">
                  {b.link || '—'}
                </td>
                <td className="px-4 py-3 text-stone-600">{b.sort_order}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="mr-2 text-amber-600 hover:underline"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b.id)}
                    className="text-red-600 hover:underline"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {banners.length === 0 && !editing && !form.image_url && (
          <p className="p-6 text-center text-stone-500">No hay banners. Creá uno para el carrusel.</p>
        )}
      </div>
    </div>
  )
}
