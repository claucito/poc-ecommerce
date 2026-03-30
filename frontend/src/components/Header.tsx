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
    <header ref={searchWrapperRef} className="sticky top-0 z-50 bg-brand-dark text-white">
      {/* Top bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight">UNIVERSO HOBBY</span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="relative flex-1 max-w-xl hidden md:block mx-8">
          <input
            type="search"
            placeholder="Buscar productos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => search.trim() && setShowSuggestions((suggestions ?? []).length > 0)}
            className="w-full rounded-full bg-white/10 px-5 py-2 text-sm text-white placeholder-neutral-400 border border-white/20 focus:bg-white/20 focus:outline-none focus:border-brand-green transition-all"
            autoComplete="off"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          {showSuggestions && (suggestions ?? []).length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-auto rounded-xl bg-neutral-900 py-2 shadow-2xl border border-white/10">
              {(suggestions ?? []).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goToProduct(p.slug)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-white/10"
                >
                  {p.image_url ? (
                    <img src={p.image_url} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                  ) : (
                    <div className="h-10 w-10 shrink-0 rounded bg-white/20" />
                  )}
                  <span className="truncate font-medium text-white">{p.name}</span>
                  <span className="ml-auto shrink-0 text-sm text-brand-green">
                    ${p.price.toLocaleString('es-AR')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </form>

        {/* Right icons */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                to="/favoritos"
                className="relative rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white"
                title="Favoritos"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {wishlistCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-offer-red px-1 text-xs font-bold text-white">
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="hidden lg:inline">{user.name || user.email.split('@')[0]}</span>
                </button>
                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-xl bg-neutral-900 py-2 shadow-2xl border border-white/10">
                      <Link
                        to="/cuenta"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white"
                      >
                        Mi cuenta
                      </Link>
                      <Link
                        to="/mis-ordenes"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white"
                      >
                        Mis órdenes
                      </Link>
                      <div className="my-1 border-t border-white/10" />
                      <button
                        type="button"
                        onClick={() => { setUserMenuOpen(false); logout(); }}
                        className="block w-full px-4 py-2 text-left text-sm text-white/80 hover:bg-white/10 hover:text-white"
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
                className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
              >
                Ingresar
              </Link>
              <Link
                to="/registro"
                className="rounded-full bg-brand-green px-4 py-2 text-sm font-medium text-white hover:bg-brand-green/90"
              >
                Registrarme
              </Link>
            </>
          )}

          {/* Cart */}
          <Link
            to="/carrito"
            className="relative flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="hidden lg:inline">
              {totalItems > 0 ? `${totalItems} · $${totalAmount.toLocaleString('es-AR')}` : 'Carrito'}
            </span>
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-offer-red text-xs font-bold text-white">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>

          {/* Mobile menu burger */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Menú categorías"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile search */}
      <div className="border-t border-white/10 px-4 py-2 md:hidden">
        <form onSubmit={handleSearch} className="relative">
          <input
            type="search"
            placeholder="Buscar productos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full bg-white/10 px-4 py-2 text-sm text-white placeholder-neutral-400 border border-white/20 focus:bg-white/20 focus:outline-none"
            autoComplete="off"
          />
          {showSuggestions && (suggestions ?? []).length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-60 overflow-auto rounded-xl bg-neutral-900 py-2 shadow-2xl border border-white/10">
              {(suggestions ?? []).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goToProduct(p.slug)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-white/10"
                >
                  {p.image_url ? (
                    <img src={p.image_url} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                  ) : (
                    <div className="h-10 w-10 shrink-0 rounded bg-white/20" />
                  )}
                  <span className="truncate font-medium text-white">{p.name}</span>
                </button>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Categories nav */}
      <nav className="border-t border-white/10 hidden md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-0 px-4">
          {(categories ?? []).map((c) => (
            <Link
              key={c.id}
              to={`/buscar?categoria=${c.slug}`}
              className="border-b-2 border-transparent px-4 py-3 text-sm font-medium text-white/70 hover:border-brand-green hover:bg-white/5 hover:text-white transition-all"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile menu drawer */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/60" onClick={() => setMenuOpen(false)} />
          <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-neutral-900 py-6 shadow-2xl border-t border-white/10">
            <div className="flex items-center justify-between px-4 mb-4">
              <span className="text-lg font-bold text-white">Categorías</span>
              <button onClick={() => setMenuOpen(false)} className="p-2 text-white/60 hover:text-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="max-h-[60vh] overflow-auto px-4">
              {(categories ?? []).map((c) => (
                <Link
                  key={c.id}
                  to={`/buscar?categoria=${c.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="block py-3 text-base font-medium text-white/80 hover:text-brand-green border-b border-white/10 last:border-0"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </header>
  )
}
