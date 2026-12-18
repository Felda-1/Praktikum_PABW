import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import LoadingState from '../components/LoadingState'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/format'

export default function BusinessDetailPage() {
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
        const response = await apiRequest(`/v1/businesses/${id}`, {
          token,
          signal: controller.signal,
        })
        setItem(response?.data || null)
      } catch (err) {
        if (err?.name === 'AbortError') return
        setError(err?.message || 'Gagal memuat detail usaha.')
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
    if (!window.confirm(`Hapus usaha "${item.nama}"? Transaksi terkait juga akan terhapus.`)) return
    setDeleting(true)
    setActionError('')
    try {
      const response = await apiRequest(`/v1/businesses/${item.id}`, { method: 'DELETE', token })
      navigate('/businesses', {
        replace: true,
        state: { notice: response?.message || 'Usaha berhasil dihapus.' },
      })
    } catch (err) {
      setActionError(err?.message || 'Gagal menghapus usaha.')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <LoadingState label="Memuat detail usaha..." />

  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/businesses" className="inline-flex items-center gap-2 text-sm font-semibold text-brown-600 hover:text-gold-600">
          <Icon name="arrowLeft" className="h-4 w-4" />
          Kembali ke daftar usaha
        </Link>
        <div className="card p-6">
          <Alert
            type={errorStatus === 403 ? 'warning' : 'error'}
            message={errorStatus === 403 ? 'Akses ditolak (403)' : 'Gagal memuat usaha'}
            details={[error]}
          />
        </div>
      </div>
    )
  }

  if (!item) return null

  return (
    <div>
      <Link to="/businesses" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-brown-600 hover:text-gold-600">
        <Icon name="arrowLeft" className="h-4 w-4" />
        Kembali ke daftar usaha
      </Link>

      {notice && <Alert type="success" message={notice} className="mb-4" />}
      {actionError && <Alert type="error" message={actionError} className="mb-4" />}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">Detail Usaha</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-brown-900 sm:text-3xl">
            {item.nama}
          </h1>
          <p className="mt-1 text-sm text-brown-500">Usaha #{item.id} · terdaftar {formatDate(item.created_at)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/keuangan/new?business_id=${item.id}`} className="btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            Catat Keuangan
          </Link>
          <Link to={`/businesses/${item.id}/edit`} className="btn-secondary">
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
        <div className="card overflow-hidden">
          {item.foto_url ? (
            <img
              src={item.foto_url}
              alt={`Foto ${item.nama}`}
              className="h-full max-h-[420px] w-full bg-cream-100 object-cover"
            />
          ) : (
            <div className="flex h-[320px] items-center justify-center bg-cream-100 text-brown-400">
              Belum ada foto usaha
            </div>
          )}
        </div>

        <div className="card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="badge-gold">{item.jenis}</span>
            <span className="badge-neutral">{item.transactions_count} transaksi</span>
          </div>

          <dl className="divide-y divide-brown-100 text-sm">
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Nama usaha</dt>
              <dd className="font-semibold text-brown-900">{item.nama}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Kota</dt>
              <dd className="text-brown-800">{item.kota}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Alamat</dt>
              <dd className="text-brown-800">{item.alamat || '-'}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Nomor telepon</dt>
              <dd className="text-brown-800">{item.no_telepon || '-'}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Email</dt>
              <dd className="break-all text-brown-800">{item.email || '-'}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
              <dt className="font-semibold text-brown-500">Deskripsi</dt>
              <dd className="text-brown-800">{item.deskripsi || '-'}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
