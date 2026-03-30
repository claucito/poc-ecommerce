import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const { items, updateQuantity, removeItem, totalAmount } = useCart()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-stone-800">Tu carrito está vacío</h1>
        <p className="mt-2 text-stone-500">Agregá productos para continuar.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-amber-500 px-6 py-3 font-semibold text-white hover:bg-amber-600"
        >
          Ver productos
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-stone-800">Carrito</h1>
      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.product_id}
            className="flex flex-wrap items-center gap-4 rounded-xl border border-stone-200 bg-white p-4"
          >
            <img
              src={item.image_url || 'https://picsum.photos/80/80'}
              alt=""
              className="h-20 w-20 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-stone-800">{item.name}</p>
              <p className="text-stone-500">${item.unit_price.toLocaleString('es-AR')} c/u</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                className="rounded border border-stone-300 px-2 py-1 text-stone-600 hover:bg-stone-100"
              >
                −
              </button>
              <span className="w-8 text-center font-medium">{item.quantity}</span>
              <button
                type="button"
                onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                className="rounded border border-stone-300 px-2 py-1 text-stone-600 hover:bg-stone-100"
              >
                +
              </button>
            </div>
            <p className="font-semibold text-stone-900">
              ${(item.unit_price * item.quantity).toLocaleString('es-AR')}
            </p>
            <button
              type="button"
              onClick={() => removeItem(item.product_id)}
              className="rounded p-1 text-red-600 hover:bg-red-50"
              aria-label="Quitar"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-col items-end gap-4 border-t border-stone-200 pt-6">
        <p className="text-xl font-bold text-stone-900">
          Total: ${totalAmount.toLocaleString('es-AR')}
        </p>
        <Link
          to="/checkout"
          className="rounded-lg bg-amber-500 px-8 py-3 font-semibold text-white hover:bg-amber-600"
        >
          Ir al pago
        </Link>
      </div>
    </div>
  )
}
