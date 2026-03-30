import { useState, useEffect } from 'react'
import { api, type User } from '../../api/client'

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    email: '',
    name: '',
    last_name: '',
    password: '',
    role: 'customer',
    date_of_birth: '',
    address: '',
    phone: '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    load()
    api.get<User>('/admin/me').then(setCurrentUser).catch(() => setCurrentUser(null))
  }, [])

  function load() {
    api.get<User[]>('/admin/users').then((data) => setUsers(Array.isArray(data) ? data : [])).catch(() => setUsers([]))
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/admin/users', {
        email: form.email,
        name: form.name,
        last_name: form.last_name,
        password: form.password,
        role: form.role,
        date_of_birth: form.date_of_birth || undefined,
        address: form.address || undefined,
        phone: form.phone || undefined,
      })
      load()
      setShowForm(false)
      setForm({ email: '', name: '', last_name: '', password: '', role: 'customer', date_of_birth: '', address: '', phone: '' })
    } catch {
      // error
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (id === currentUser?.id) return
    if (!confirm('¿Eliminar este usuario?')) return
    try {
      await api.delete(`/admin/users/${id}`)
      load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('eliminarte')) alert(msg)
    }
  }

  const isSelf = (id: number) => currentUser != null && id === currentUser.id

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Usuarios</h1>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600"
        >
          Nuevo usuario
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mt-6 rounded-xl border border-stone-200 bg-white p-6"
        >
          <h2 className="font-semibold text-stone-800">Nuevo usuario</h2>
          <p className="mt-1 text-sm text-stone-500">Cliente o administrador. No se piden datos de tarjeta.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-stone-700">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">Contraseña *</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">Nombre</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">Apellido</label>
              <input
                type="text"
                value={form.last_name}
                onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">Rol</label>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              >
                <option value="customer">Cliente</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">Fecha de nacimiento</label>
              <input
                type="date"
                value={form.date_of_birth}
                onChange={(e) => setForm((f) => ({ ...f, date_of_birth: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-stone-700">Dirección (facturación)</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="Calle, número, ciudad, CP"
                className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">Teléfono</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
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
              {saving ? 'Guardando...' : 'Crear'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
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
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Email</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Rol</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-stone-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(users ?? []).map((u) => (
              <tr key={u.id} className="border-b border-stone-100 hover:bg-stone-50">
                <td className="px-4 py-3 text-sm">{u.id}</td>
                <td className="px-4 py-3 font-medium text-stone-800">{u.email}</td>
                <td className="px-4 py-3 text-sm">{(u.name || '') + (u.last_name ? ' ' + u.last_name : '') || '—'}</td>
                <td className="px-4 py-3 text-sm">{u.role}</td>
                <td className="px-4 py-3">
                  {isSelf(u.id) ? (
                    <span className="text-stone-400 text-sm" title="No podés eliminarte a vos mismo">
                      —
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDelete(u.id)}
                      className="text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
