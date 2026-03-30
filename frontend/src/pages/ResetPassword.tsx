import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { customerApi } from '../api/client'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) setError('Falta el token de recuperación.')
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.')
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await customerApi.auth.resetPassword(token, password)
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al restablecer la contraseña.')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold text-stone-800">Contraseña actualizada</h1>
        <p className="mt-2 text-stone-600">Ya podés iniciar sesión con tu nueva contraseña.</p>
        <Link
          to="/ingresar"
          className="mt-6 inline-block rounded-lg bg-amber-500 px-6 py-2 font-medium text-white hover:bg-amber-600"
        >
          Iniciar sesión
        </Link>
      </div>
    )
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <p className="text-red-600">Falta el token. Solicitá un nuevo enlace desde &quot;¿Olvidaste tu contraseña?&quot;</p>
        <Link to="/olvide-mi-password" className="mt-4 inline-block text-amber-600 hover:underline">
          Solicitar enlace
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-stone-800">Nueva contraseña</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}
        <div>
          <label className="block text-sm font-medium text-stone-700">Nueva contraseña *</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">Confirmar contraseña *</label>
          <input
            type="password"
            required
            minLength={6}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
        >
          {loading ? 'Guardando...' : 'Restablecer contraseña'}
        </button>
      </form>
      <p className="mt-6">
        <Link to="/ingresar" className="text-amber-600 hover:underline">
          Volver a iniciar sesión
        </Link>
      </p>
    </div>
  )
}
