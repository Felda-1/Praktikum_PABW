import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 p-6">
      <div className="card max-w-md p-8 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">404</p>
        <h1 className="mt-2 text-2xl font-extrabold text-brown-900">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-brown-500">
          Halaman yang Anda buka tidak tersedia di aplikasi FINBISKU.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Kembali ke dashboard
        </Link>
      </div>
    </div>
  )
}
