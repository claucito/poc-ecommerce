import { Outlet } from 'react-router-dom'
import Header from './Header'

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-100">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-brand-dark text-white/60 py-8 text-center text-sm">
        <div className="mx-auto max-w-6xl px-4">
          <p className="font-bold text-white text-lg mb-2">UNIVERSO HOBBY</p>
          <p>© {new Date().getFullYear()} Universo Hobby. Todos los derechos reservados.</p>
          <div className="mt-4 flex justify-center gap-6 text-xs">
            <span>Montevideo, Uruguay</span>
            <span>·</span>
            <span>info@universohobby.uy</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
