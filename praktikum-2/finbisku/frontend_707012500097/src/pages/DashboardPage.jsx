import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatRupiah } from '../utils/format'

export default function DashboardPage() {
  const { token, user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return undefined
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      try {
        const [businesses, keuangan] = await Promise.all([
          apiRequest('/v1/businesses?page=1', { token, signal: controller.signal }),
          apiRequest('/v1/keuangans?page=1', { token, signal: controller.signal }),
        ])
        setSummary({
          businesses: businesses?.data || [],
          businessTotal: businesses?.total || 0,
          keuangan: keuangan?.data || [],
          keuanganTotal: keuangan?.total || 0,
          transactionsCount: (businesses?.data || []).reduce(
            (total, item) => total + Number(item.transactions_count || 0),
            0,
          ),
        })
      } catch (err) {
        if (err?.name === 'AbortError') return
        setError(err?.message || 'Gagal memuat ringkasan dashboard.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [token])

  const stats = [
    {
      label: 'Usaha terdaftar',
      value: summary ? summary.businessTotal : '-',
      note: 'Sesuai hak akses akun',
      icon: 'briefcase',
    },
    {
      label: 'Transaksi keuangan',
      value: summary ? summary.keuanganTotal : '-',
      note: 'Pemasukan dan pengeluaran',
      icon: 'wallet',
    },
    {
      label: 'Transaksi usaha',
      value: summary ? summary.transactionsCount : '-',
      note: 'Dari daftar usaha yang tampil',
      icon: 'receipt',
    },
    {
      label: 'Role akun',
      value: user?.role ? user.role : '-',
      note: user?.email || '',
      icon: 'user',
    },
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title={`Halo, ${user?.name || 'Pengguna'}`}
        description="Ringkasan usaha dan keuangan yang dapat Anda kelola melalui REST API FINBISKU."
        action={
          <Link to="/businesses/new" className="btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            Tambah Usaha
          </Link>
        }
      />

      {loading ? (
        <LoadingState label="Memuat ringkasan..." />
      ) : error ? (
        <Alert type="error" message={error} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-brown-400">{stat.label}</p>
                    <p className="mt-2 text-2xl font-extrabold capitalize tracking-tight text-brown-900">
                      {stat.value}
                    </p>
                    <p className="mt-1 truncate text-xs text-brown-400">{stat.note}</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream-100 text-brown-700">
                    <Icon name={stat.icon} className="h-5 w-5" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="card p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-brown-900">Usaha</h2>
                  <p className="text-sm text-brown-500">Daftar usaha yang dapat Anda kelola.</p>
                </div>
                <Link to="/businesses" className="text-sm font-semibold text-brown-700 hover:text-gold-600">
                  Lihat semua
                </Link>
              </div>

              {summary.businesses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-brown-200 bg-cream-50 p-6 text-center text-sm text-brown-500">
                  Belum ada usaha.{' '}
                  <Link to="/businesses/new" className="font-semibold text-brown-700 hover:text-gold-600">
                    Tambahkan usaha pertama.
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {summary.businesses.slice(0, 5).map((item) => (
                    <Link
                      key={item.id}
                      to={`/businesses/${item.id}`}
                      className="flex items-center gap-3 rounded-xl border border-brown-100 p-3 transition hover:border-brown-200 hover:bg-cream-50"
                    >
                      {item.foto_url ? (
                        <img
                          src={item.foto_url}
                          alt={item.nama}
                          className="h-12 w-12 rounded-lg border border-brown-100 object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-cream-100 text-lg font-extrabold text-brown-600">
                          {item.nama?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-brown-900">{item.nama}</p>
                        <p className="truncate text-xs text-brown-500">
                          {item.jenis} · {item.kota}
                        </p>
                      </div>
                      <span className="badge-neutral">{item.transactions_count} transaksi</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="card p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-brown-900">Keuangan terbaru</h2>
                  <p className="text-sm text-brown-500">Transaksi keuangan terbaru yang tercatat.</p>
                </div>
                <Link to="/keuangan" className="text-sm font-semibold text-brown-700 hover:text-gold-600">
                  Lihat semua
                </Link>
              </div>

              {summary.keuangan.length === 0 ? (
                <div className="rounded-xl border border-dashed border-brown-200 bg-cream-50 p-6 text-center text-sm text-brown-500">
                  Belum ada transaksi keuangan.{' '}
                  <Link to="/keuangan/new" className="font-semibold text-brown-700 hover:text-gold-600">
                    Catat transaksi pertama.
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {summary.keuangan.slice(0, 5).map((item) => (
                    <Link
                      key={item.id}
                      to={`/keuangan/${item.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-brown-100 p-3 transition hover:border-brown-200 hover:bg-cream-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-brown-900">
                          {item.kategori} · {item.business_nama || '-'}
                        </p>
                        <p className="text-xs text-brown-500">{formatDate(item.tanggal)}</p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`whitespace-nowrap text-sm font-extrabold ${
                            item.jenis === 'pemasukan' ? 'text-brown-700' : 'text-red-700'
                          }`}
                        >
                          {item.jenis === 'pemasukan' ? '+' : '-'}
                          {formatRupiah(item.jumlah)}
                        </p>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-brown-400">
                          {item.jenis}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
