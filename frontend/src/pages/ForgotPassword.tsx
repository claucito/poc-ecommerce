import { useState } from 'react'
import { Link } from 'react-router-dom'
import { customerApi } from '../api/client'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [resetToken, setResetToken] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await customerApi.auth.forgotPassword(email)
      setResetToken(res.reset_token || '')
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al solicitar recuperación.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold text-stone-800">Revisá tu correo</h1>
        <p className="mt-2 text-stone-600">
          En esta versión de prueba mostramos el enlace de recuperación aquí. En producción se enviaría por email.
        </p>
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-stone-700">Usá este enlace para restablecer tu contraseña:</p>
          <Link
            to={`/restablecer-password?token=${encodeURIComponent(resetToken)}`}
            className="mt-2 block break-all text-sm text-amber-700 underline"
          >
            Restablecer contraseña
          </Link>
        </div>
        <p className="mt-6">
          <Link to="/ingresar" className="text-amber-600 hover:underline">
            Volver a iniciar sesión
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-stone-800">¿Olvidaste tu contraseña?</h1>
      <p className="mt-1 text-sm text-stone-600">
        Ingresá tu email y te indicamos cómo restablecerla.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}
        <div>
          <label className="block text-sm font-medium text-stone-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
        >
          {loading ? 'Enviando...' : 'Enviar enlace'}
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
