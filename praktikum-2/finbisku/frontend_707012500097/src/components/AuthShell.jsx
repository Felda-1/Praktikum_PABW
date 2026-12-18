import { Link } from 'react-router-dom'

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen bg-cream-50">
      <aside className="hidden w-[44%] flex-col justify-between bg-brown-800 p-10 text-cream-100 lg:flex">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400 text-xl font-extrabold text-brown-900">
              F
            </span>
            <div>
              <p className="text-xl font-extrabold tracking-tight text-cream-50">FINBISKU</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brown-300">
                Keuangan Bisnis UMKM
              </p>
            </div>
          </div>

          <div className="mt-20 max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">Ruang kerja usaha</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-cream-50">
              Catat usaha dan keuanganmu dalam satu tempat.
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-brown-200">
              Kelola profil usaha, pantau pemasukan dan pengeluaran, serta simpan bukti transaksi
              dengan rapi melalui REST API FINBISKU.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-sm text-brown-200">
          <div className="flex items-center gap-3 rounded-xl border border-brown-700 bg-brown-900/30 px-4 py-3">
            <span className="h-2 w-2 rounded-full bg-gold-400" />
            Data usaha dan transaksi tersimpan di database.
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-brown-700 bg-brown-900/30 px-4 py-3">
            <span className="h-2 w-2 rounded-full bg-gold-400" />
            Akses aman menggunakan token autentikasi.
          </div>
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <Link to="/login" className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-lg font-extrabold text-brown-900">
              F
            </span>
            <span className="text-lg font-extrabold tracking-tight text-brown-900">FINBISKU</span>
          </Link>

          <div className="card p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">FINBISKU Web</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-brown-900">{title}</h2>
            {subtitle && <p className="mt-1.5 text-sm text-brown-500">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>

          {footer && <div className="mt-5 text-center text-sm text-brown-500">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
