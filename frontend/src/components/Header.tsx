import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'
import { api, type Category, type Product } from '../api/client'

const SEARCH_DEBOUNCE_MS = 280
const SUGGESTIONS_LIMIT = 8

export default function Header() {
  const navigate = useNavigate()
  const { totalItems, totalAmount } = useCart()
  const { user, logout } = useAuth()
  const { wishlistCount } = useWishlist()
  const [search, setSearch] = useState('')
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchWrapperRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    api.get<Category[]>('/categories').then((data) => setCategories(Array.isArray(data) ? data : [])).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    const q = search.trim()
    if (!q) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }
    debounceRef.current = setTimeout(() => {
      api
        .get<Product[]>(`/products/search?q=${encodeURIComponent(q)}&limit=${SUGGESTIONS_LIMIT}`)
        .then((data) => {
          const list = Array.isArray(data) ? data : []
          setSuggestions(list)
          setShowSuggestions(list.length > 0)
        })
        .catch(() => {
          setSuggestions([])
          setShowSuggestions(false)
        })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [search])

  const handleClickOutside = useCallback((e: MouseEvent) => {
    const el = searchWrapperRef.current
    if (el && !el.contains(e.target as Node)) setShowSuggestions(false)
  }, [])

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [handleClickOutside])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/buscar?q=${encodeURIComponent(search.trim())}`)
      setSearch('')
      setShowSuggestions(false)
    }
  }

  const goToProduct = (slug: string) => {
    setSearch('')
    setSuggestions([])
    setShowSuggestions(false)
    navigate(`/producto/${slug}`)
  }

  return (
    <header ref={searchWrapperRef} className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-xl font-bold text-stone-800">
          Tienda POC
        </Link>

        <form onSubmit={handleSearch} className="relative flex-1 max-w-xl hidden sm:block">
          <input
            type="search"
            placeholder="Buscar productos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => search.trim() && setShowSuggestions((suggestions ?? []).length > 0)}
            className="w-full rounded-lg border border-stone-300 px-4 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            autoComplete="off"
          />
          {showSuggestions && (suggestions ?? []).length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-80 overflow-auto rounded-xl border border-stone-200 bg-white py-2 shadow-lg">
              {(suggestions ?? []).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goToProduct(p.slug)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-amber-50"
                >
                  {p.image_url ? (
                    <img src={p.image_url} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                  ) : (
                    <div className="h-10 w-10 shrink-0 rounded bg-stone-200" />
                  )}
                  <span className="truncate font-medium text-stone-800">{p.name}</span>
                  <span className="ml-auto shrink-0 text-sm text-stone-500">
                    ${p.price.toLocaleString('es-AR')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </form>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <Link
                to="/favoritos"
                className="relative hidden rounded-lg p-2 text-stone-600 hover:bg-stone-100 sm:flex"
                title="Favoritos"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {wishlistCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-xs font-bold text-white">
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <span className="hidden max-w-[120px] truncate sm:inline">{user.name || user.email}</span>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </button>
                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-xl border border-stone-200 bg-white py-2 shadow-lg">
                      <Link
                        to="/cuenta"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-stone-700 hover:bg-amber-50"
                      >
                        Mi cuenta
                      </Link>
                      <Link
                        to="/mis-ordenes"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-stone-700 hover:bg-amber-50"
                      >
                        Mis órdenes
                      </Link>
                      <Link
                        to="/favoritos"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-stone-700 hover:bg-amber-50 sm:hidden"
                      >
                        Favoritos{wishlistCount > 0 ? ` (${wishlistCount})` : ''}
                      </Link>
                      <button
                        type="button"
                        onClick={() => { setUserMenuOpen(false); logout(); }}
                        className="block w-full px-4 py-2 text-left text-stone-700 hover:bg-amber-50"
                      >
                        Cerrar sesión
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/ingresar"
                className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Iniciar sesión
              </Link>
              <Link
                to="/registro"
                className="hidden rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium text-white hover:bg-amber-600 sm:block"
              >
                Registrarse
              </Link>
            </>
          )}
          {/* Burger menu */}
          <div className="relative sm:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="rounded-lg p-2 text-stone-600 hover:bg-stone-100"
              aria-label="Menú categorías"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-stone-200 bg-white py-2 shadow-lg">
                  <p className="px-4 py-2 text-xs font-semibold uppercase text-stone-400">
                    Categorías
                  </p>
                  {(categories ?? []).map((c) => (
                    <Link
                      key={c.id}
                      to={`/buscar?categoria=${c.slug}`}
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-stone-700 hover:bg-amber-50"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          <Link
            to="/carrito"
            className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="hidden sm:inline">
              {totalItems} · ${totalAmount.toLocaleString('es-AR')}
            </span>
            <span className="sm:hidden">{totalItems}</span>
          </Link>
        </div>
      </div>

      {/* Search bar móvil */}
      <div className="border-t border-stone-100 px-4 py-2 sm:hidden">
        <form onSubmit={handleSearch} className="relative">
          <input
            type="search"
            placeholder="Buscar productos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => search.trim() && setShowSuggestions((suggestions ?? []).length > 0)}
            className="w-full rounded-lg border border-stone-300 px-4 py-2 text-sm focus:border-amber-500 focus:outline-none"
            autoComplete="off"
          />
          {showSuggestions && (suggestions ?? []).length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-auto rounded-xl border border-stone-200 bg-white py-2 shadow-lg">
              {(suggestions ?? []).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goToProduct(p.slug)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-amber-50"
                >
                  {p.image_url ? (
                    <img src={p.image_url} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                  ) : (
                    <div className="h-10 w-10 shrink-0 rounded bg-stone-200" />
                  )}
                  <span className="truncate font-medium text-stone-800">{p.name}</span>
                  <span className="ml-auto shrink-0 text-sm text-stone-500">
                    ${p.price.toLocaleString('es-AR')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Categorías desktop */}
      <nav className="hidden border-t border-stone-100 sm:block">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-1 px-4 py-2">
          {(categories ?? []).map((c) => (
            <Link
              key={c.id}
              to={`/buscar?categoria=${c.slug}`}
              className="rounded-md px-3 py-1.5 text-sm text-stone-600 hover:bg-amber-50 hover:text-amber-800"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}
