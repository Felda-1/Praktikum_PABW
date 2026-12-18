import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Icon from './Icon'

const navItems = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/businesses', label: 'Usaha', icon: 'briefcase' },
  { to: '/keuangan', label: 'Keuangan', icon: 'wallet' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <div className="min-h-screen bg-cream-50">
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-brown-800 text-cream-100 transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-brown-700 px-5 py-5">
          <NavLink to="/" onClick={() => setOpen(false)} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-lg font-extrabold text-brown-900">
              F
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight text-cream-50">FINBISKU</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-brown-300">
                Keuangan Bisnis UMKM
              </span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1.5 text-brown-300 hover:bg-brown-700 hover:text-cream-50 lg:hidden"
            aria-label="Tutup menu"
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Menu utama">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brown-400">Menu</p>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gold-400 text-brown-900 shadow-sm'
                    : 'text-brown-200 hover:bg-brown-700 hover:text-cream-50'
                }`
              }
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}

          <div className="mt-8 rounded-2xl border border-brown-700 bg-brown-900/40 p-4">
            <p className="text-xs font-semibold text-brown-300">Masuk sebagai</p>
            <p className="mt-1 truncate text-sm font-bold text-cream-50">{user?.name}</p>
            <p className="truncate text-xs text-brown-300">{user?.email}</p>
            <span className="mt-3 inline-flex rounded-full bg-brown-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold-200">
              {user?.role || 'user'}
            </span>
          </div>
        </nav>

        <div className="border-t border-brown-700 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-brown-200 transition hover:bg-brown-700 hover:text-cream-50"
          >
            <Icon name="logout" className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-brown-900/50 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Tutup menu"
        />
      )}

      <div className="flex min-h-screen flex-col lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brown-100 bg-cream-50/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg border border-brown-200 bg-white p-2 text-brown-700 hover:bg-cream-100 lg:hidden"
              aria-label="Buka menu"
            >
              <Icon name="menu" />
            </button>
            <span className="text-sm font-semibold text-brown-600">Ruang kerja FINBISKU</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-brown-900">{user?.name}</p>
              <p className="text-xs capitalize text-brown-500">{user?.role || 'user'}</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-brown-200 bg-cream-100 text-sm font-bold text-brown-700">
              {initials || 'U'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-brown-100 px-6 py-4 text-center text-xs text-brown-400">
          FINBISKU — aplikasi keuangan bisnis UMKM berbasis REST API.
        </footer>
      </div>
    </div>
  )
}
