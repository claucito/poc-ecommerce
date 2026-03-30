import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'

const emptyForm = {
  customer_email: '',
  customer_name: '',
  address: '',
  phone: '',
  card_number: '',
  card_expiry: '',
  card_cvv: '',
}

export default function Checkout() {
  const navigate = useNavigate()
  const { items, totalAmount, clearCart } = useCart()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [validating, setValidating] = useState(true)
  const [stockError, setStockError] = useState('')
  const [error, setError] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [discountAmount, setDiscountAmount] = useState(0)
  const [couponError, setCouponError] = useState('')
  const [validatingCoupon, setValidatingCoupon] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const finalTotal = Math.max(0, totalAmount - discountAmount)

  useEffect(() => {
    if (user) {
      const fullName = [user.name, user.last_name].filter(Boolean).join(' ') || user.email
      setForm((f) => ({
        ...f,
        customer_email: user.email,
        customer_name: fullName,
        address: user.address || f.address,
        phone: user.phone || f.phone,
      }))
    }
  }, [user])

  useEffect(() => {
    if (items.length === 0) {
      setValidating(false)
      return
    }
    setStockError('')
    setValidating(true)
    api
      .post<{ status: string }>('/orders/validate', {
        items: items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
          name: i.name,
          image_url: i.image_url,
        })),
      })
      .then(() => setValidating(false))
      .catch((err) => {
        setStockError(err instanceof Error ? err.message : 'Error al validar el carrito.')
        setValidating(false)
      })
  }, [items])

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase()
    if (!code) {
      setCouponError('Ingresá el código del cupón.')
      return
    }
    setCouponError('')
    setValidatingCoupon(true)
    try {
      const res = await api.post<{ valid: boolean; discount_amount: number }>('/coupons/validate', {
        code,
        items: items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
          name: i.name,
          image_url: i.image_url,
        })),
      })
      setDiscountAmount(res.discount_amount ?? 0)
      if ((res.discount_amount ?? 0) <= 0) {
        setCouponError('Cupón no válido o no aplicable.')
      }
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : 'Error al validar el cupón.')
      setDiscountAmount(0)
    } finally {
      setValidatingCoupon(false)
    }
  }

  const removeCoupon = () => {
    setCouponCode('')
    setDiscountAmount(0)
    setCouponError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) {
      setError('El carrito está vacío.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const payload = {
        ...form,
        items: items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
          name: i.name,
          image_url: i.image_url,
        })),
      } as { coupon_code?: string; [k: string]: unknown }
      if (discountAmount > 0 && couponCode.trim()) {
        payload.coupon_code = couponCode.trim().toUpperCase()
      }
      const order = await api.post<{ id: number }>('/orders', payload)
      clearCart()
      navigate(`/orden/${order.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar el pago.')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0 && !loading) {
    navigate('/carrito')
    return null
  }

  if (validating) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-stone-800">Checkout</h1>
        <p className="text-stone-500">Verificando disponibilidad...</p>
      </div>
    )
  }

  if (stockError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-stone-800">Checkout</h1>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p className="font-medium">No se puede completar la compra</p>
          <p className="mt-1 text-sm">{stockError}</p>
        </div>
        <p className="mt-4">
          <Link to="/carrito" className="text-amber-600 hover:underline">
            Volver al carrito
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-stone-800">Checkout</h1>

      <div className="mb-6 rounded-lg border border-stone-200 bg-stone-50 p-4">
        <p className="text-sm text-stone-600">
          Subtotal: <strong>${totalAmount.toLocaleString('es-AR')}</strong>
        </p>
        {discountAmount > 0 && (
          <p className="mt-1 text-sm text-green-700">
            Descuento (cupón): <strong>-${discountAmount.toLocaleString('es-AR')}</strong>
          </p>
        )}
        <p className="mt-2 text-stone-700">
          Total a pagar: <strong>${finalTotal.toLocaleString('es-AR')}</strong>
        </p>
      </div>

      <div className="mb-6 rounded-lg border border-stone-200 p-4">
        <label className="block text-sm font-medium text-stone-700">¿Tenés un cupón?</label>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            placeholder="Ej: VERANO20"
            value={couponCode}
            onChange={(e) => {
              setCouponCode(e.target.value.toUpperCase())
              setCouponError('')
            }}
            className="flex-1 rounded-lg border border-stone-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <button
            type="button"
            onClick={applyCoupon}
            disabled={validatingCoupon}
            className="rounded-lg bg-stone-600 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
          >
            {validatingCoupon ? '...' : 'Aplicar'}
          </button>
          {discountAmount > 0 && (
            <button
              type="button"
              onClick={removeCoupon}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm text-stone-600 hover:bg-stone-100"
            >
              Quitar
            </button>
          )}
        </div>
        {couponError && (
          <p className="mt-2 text-sm text-red-600">{couponError}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}
        <div>
          <label className="block text-sm font-medium text-stone-700">Email</label>
          <input
            type="email"
            required
            value={form.customer_email}
            onChange={(e) => setForm((f) => ({ ...f, customer_email: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">Nombre completo</label>
          <input
            type="text"
            required
            value={form.customer_name}
            onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">Dirección de envío</label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">Teléfono</label>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-stone-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
          <p className="mb-3 text-sm font-medium text-stone-700">Datos de pago (simulado)</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm text-stone-600">Número de tarjeta</label>
              <input
                type="text"
                placeholder="4242 4242 4242 4242"
                value={form.card_number}
                onChange={(e) => setForm((f) => ({ ...f, card_number: e.target.value }))}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-stone-600">Vencimiento</label>
              <input
                type="text"
                placeholder="MM/AA"
                value={form.card_expiry}
                onChange={(e) => setForm((f) => ({ ...f, card_expiry: e.target.value }))}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-stone-600">CVV</label>
              <input
                type="text"
                placeholder="123"
                value={form.card_cvv}
                onChange={(e) => setForm((f) => ({ ...f, card_cvv: e.target.value }))}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-stone-500">En esta POC el pago siempre se aprueba.</p>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
        >
          {loading ? 'Procesando...' : 'Confirmar compra'}
        </button>
      </form>
    </div>
  )
}
