import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import LoadingState from '../components/LoadingState'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatRupiah } from '../utils/format'

export default function KeuanganDetailPage() {
  const { id } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errorStatus, setErrorStatus] = useState(null)
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [actionError, setActionError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (location.state?.notice) {
      setNotice(location.state.notice)
      window.history.replaceState({}, '')
    }
  }, [location.state])

  useEffect(() => {
    if (!token) return undefined
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      setErrorStatus(null)
      try {
        const response = await apiRequest(`/v1/keuangans/${id}`, {
          token,
          signal: controller.signal,
        })
        setItem(response?.data || null)
      } catch (err) {
        if (err?.name === 'AbortError') return
        setError(err?.message || 'Gagal memuat detail keuangan.')
        setErrorStatus(err?.status || null)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [token, id])

  const handleDelete = async () => {
    if (!item) return
    if (!window.confirm(`Hapus transaksi ${item.kategori} sebesar ${formatRupiah(item.jumlah)}?`)) return
    setDeleting(true)
    setActionError('')
    try {
      const response = await apiRequest(`/v1/keuangans/${item.id}`, { method: 'DELETE', token })
      navigate('/keuangan', {
        replace: true,
        state: { notice: response?.message || 'Transaksi keuangan berhasil dihapus.' },
      })
    } catch (err) {
      setActionError(err?.message || 'Gagal menghapus transaksi keuangan.')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <LoadingState label="Memuat detail keuangan..." />

  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/keuangan" className="inline-flex items-center gap-2 text-sm font-semibold text-brown-600 hover:text-gold-600">
          <Icon name="arrowLeft" className="h-4 w-4" />
          Kembali ke daftar keuangan
        </Link>
        <div className="card p-6">
          <Alert
            type={errorStatus === 403 ? 'warning' : 'error'}
            message={errorStatus === 403 ? 'Akses ditolak (403)' : 'Gagal memuat keuangan'}
            details={[error]}
          />
        </div>
      </div>
    )
  }

  if (!item) return null

  const isImage = /\.(jpe?g|png)$/i.test(item.bukti || '')

  return (
    <div>
      <Link to="/keuangan" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-brown-600 hover:text-gold-600">
        <Icon name="arrowLeft" className="h-4 w-4" />
        Kembali ke daftar keuangan
      </Link>

      {notice && <Alert type="success" message={notice} className="mb-4" />}
      {actionError && <Alert type="error" message={actionError} className="mb-4" />}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">Detail Keuangan</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-brown-900 sm:text-3xl">
            {item.kategori}
          </h1>
          <p className="mt-1 text-sm text-brown-500">
            Transaksi #{item.id} · {formatDate(item.tanggal)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/keuangan/${item.id}/edit`} className="btn-secondary">
            <Icon name="edit" className="h-4 w-4" />
            Ubah
          </Link>
          <button type="button" onClick={handleDelete} disabled={deleting} className="btn-danger">
            <Icon name="trash" className="h-4 w-4" />
            {deleting ? 'Menghapus...' : 'Hapus'}
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                item.jenis === 'pemasukan'
                  ? 'badge-gold capitalize'
                  : 'inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold capitalize text-red-700'
              }
            >
              {item.jenis}
            </span>
            <span className="badge-neutral">{item.business_nama || '-'}</span>
          </div>

          <p
            className={`mt-6 text-3xl font-extrabold tracking-tight ${
              item.jenis === 'pemasukan' ? 'text-brown-800' : 'text-red-700'
            }`}
          >
            {item.jenis === 'pemasukan' ? '+' : '-'}
            {formatRupiah(item.jumlah)}
          </p>

          <dl className="mt-6 divide-y divide-brown-100 text-sm">
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Usaha</dt>
              <dd>
                <Link
                  to={`/businesses/${item.business_id}`}
                  className="font-semibold text-brown-800 hover:text-gold-600"
                >
                  {item.business_nama || `Usaha #${item.business_id}`}
                </Link>
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Jenis</dt>
              <dd className="capitalize text-brown-800">{item.jenis}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Kategori</dt>
              <dd className="text-brown-800">{item.kategori}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Tanggal</dt>
              <dd className="text-brown-800">{formatDate(item.tanggal)}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Keterangan</dt>
              <dd className="text-brown-800">{item.keterangan || '-'}</dd>
            </div>
          </dl>
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-brown-900">Bukti Transaksi</h2>
          <p className="mt-1 text-sm text-brown-500">Berkas bukti yang diunggah untuk transaksi ini.</p>

          {item.bukti_url ? (
            <div className="mt-4 space-y-4">
              {isImage ? (
                <img
                  src={item.bukti_url}
                  alt={`Bukti ${item.kategori}`}
                  className="max-h-[360px] w-full rounded-xl border border-brown-100 bg-cream-100 object-contain"
                />
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-brown-100 bg-cream-50 p-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-100 text-gold-600">
                    <Icon name="receipt" className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brown-900">
                      {item.bukti?.split('/').pop() || 'Berkas bukti'}
                    </p>
                    <p className="text-xs text-brown-500">Dokumen bukti transaksi</p>
                  </div>
                </div>
              )}
              <a
                href={item.bukti_url}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary w-full sm:w-auto"
              >
                <Icon name="eye" className="h-4 w-4" />
                Buka Berkas Bukti
              </a>
            </div>
          ) : (
            <div className="mt-4 flex h-48 items-center justify-center rounded-xl border border-dashed border-brown-200 bg-cream-50 text-sm text-brown-400">
              Tidak ada berkas bukti
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
