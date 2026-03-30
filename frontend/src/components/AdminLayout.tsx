import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

const ADMIN_PUBLIC = ['/admin/login']

const linkClass = 'block rounded-lg px-4 py-2 text-stone-600 hover:bg-amber-50 hover:text-amber-800'

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const isPublic = ADMIN_PUBLIC.some((p) => location.pathname.startsWith(p))
  const token = localStorage.getItem('admin_token')

  const isGestionPath = ['/admin/categorias', '/admin/tags', '/admin/cupones'].some((p) =>
    location.pathname.startsWith(p)
  )
  const [gestionOpen, setGestionOpen] = useState(isGestionPath)

  useEffect(() => {
    if (isGestionPath) setGestionOpen(true)
  }, [isGestionPath])

  useEffect(() => {
    if (!isPublic && !token) {
      navigate('/admin/login', { replace: true })
    }
  }, [isPublic, token, navigate])

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    navigate('/admin/login', { replace: true })
  }

  if (!isPublic && !token) {
    return null
  }

  if (isPublic) {
    return <Outlet />
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <aside className="fixed left-0 top-0 z-40 h-full w-56 border-r border-stone-200 bg-white">
        <div className="p-4">
          <Link to="/admin/dashboard" className="text-lg font-bold text-stone-800">
            Admin POC
          </Link>
        </div>
        <nav className="space-y-0.5 p-2">
          <Link to="/admin/dashboard" className={linkClass}>
            Dashboard
          </Link>
          <Link to="/admin/productos" className={linkClass}>
            Productos
          </Link>
          <Link to="/admin/ordenes" className={linkClass}>
            Órdenes
          </Link>
          <div>
            <button
              type="button"
              onClick={() => setGestionOpen((o) => !o)}
              className={`flex w-full items-center justify-between rounded-lg px-4 py-2 text-left text-stone-600 hover:bg-amber-50 hover:text-amber-800 ${gestionOpen ? 'bg-amber-50/50 text-amber-800' : ''}`}
              aria-expanded={gestionOpen}
            >
              <span>Gestión</span>
              <svg
                className={`h-4 w-4 shrink-0 transition-transform ${gestionOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {gestionOpen && (
              <div className="ml-2 mt-0.5 space-y-0.5 border-l border-stone-200 pl-2">
                <Link to="/admin/categorias" className={linkClass}>
                  Categorías
                </Link>
                <Link to="/admin/tags" className={linkClass}>
                  Tags
                </Link>
                <Link to="/admin/cupones" className={linkClass}>
                  Cupones
                </Link>
              </div>
            )}
          </div>
          <Link to="/admin/banners" className={linkClass}>
            Banners
          </Link>
          <Link to="/admin/diseno" className={linkClass}>
            Editor de diseño
          </Link>
          <Link to="/admin/usuarios" className={linkClass}>
            Usuarios
          </Link>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-2">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-lg px-4 py-2 text-left text-sm text-stone-500 hover:bg-stone-100"
          >
            Cerrar sesión
          </button>
          <Link
            to="/"
            className="mt-1 block rounded-lg px-4 py-2 text-left text-sm text-stone-500 hover:bg-stone-100"
          >
            Ver tienda
          </Link>
        </div>
      </aside>
      <main className="pl-56">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
