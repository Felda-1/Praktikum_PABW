import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <p className="text-5xl font-black text-indigo-200">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-slate-500">Alamat yang Anda buka tidak tersedia di SiPustaka.</p>
      <Link to="/" className="mt-5 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
        Kembali ke katalog
      </Link>
    </div>
  )
}
