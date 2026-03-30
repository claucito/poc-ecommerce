import { Outlet } from 'react-router-dom'
import Header from './Header'

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-stone-200 bg-stone-100 py-6 text-center text-sm text-stone-500">
        Tienda POC · Prueba de concepto
      </footer>
    </div>
  )
}
