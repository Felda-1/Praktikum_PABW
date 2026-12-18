import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'
import BookCover from '../components/BookCover'
import LoadingState from '../components/LoadingState'

export default function LoanDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { token } = useAuth()
  const [loan, setLoan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    async function loadLoan() {
      setLoading(true)
      setError(null)
      try {
        const response = await apiRequest(`/loans/${id}`, { token })
        if (active) setLoan(response?.data || null)
      } catch (err) {
        if (active) setError(err)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadLoan()
    return () => {
      active = false
    }
  }, [id, token])

  const handleReturn = async () => {
    setBusy(true)
    try {
      const today = new Date().toISOString().slice(0, 10)
      const returnDate = today < loan.tanggal_pinjam ? loan.tanggal_pinjam : today
      const response = await apiRequest(`/loans/${loan.id}`, {
        method: 'PATCH',
        body: {
          book_id: loan.book_id,
          tanggal_pinjam: loan.tanggal_pinjam,
          tanggal_kembali: returnDate,
          status: 'Dikembalikan',
        },
        token,
      })
      setLoan((current) => ({
        ...current,
        status: 'Dikembalikan',
        tanggal_kembali: returnDate,
      }))
      setError(null)
      window.alert(response?.message || 'Buku berhasil dikembalikan.')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Hapus peminjaman ini?')) return
    setBusy(true)
    try {
      await apiRequest(`/loans/${loan.id}`, { method: 'DELETE', token })
      navigate('/loans', { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingState label="Memuat detail peminjaman..." />

  if (error) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Alert
          type={error.status === 403 ? 'warning' : error.status === 404 ? 'info' : 'error'}
          title={
            error.status === 403
              ? 'Akses ditolak (403)'
              : error.status === 404
                ? 'Peminjaman tidak ditemukan'
                : 'Gagal memuat peminjaman'
          }
        >
          {error.message}
        </Alert>
        <Link to="/loans" className="inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-800">
          ← Kembali ke daftar peminjaman
        </Link>
      </div>
    )
  }

  if (!loan) return null

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/loans" className="inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-800">
        ← Kembali ke daftar peminjaman
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="h-48 w-36 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <BookCover book={loan.book} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Detail Peminjaman</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{loan.book?.judul || 'Buku tidak ditemukan'}</h1>
            <p className="mt-1 text-sm text-slate-500">{loan.book?.penulis || '-'}</p>
            <span
              className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                loan.status === 'Dikembalikan' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
              }`}
            >
              {loan.status}
            </span>

            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Tanggal Pinjam</dt>
                <dd className="mt-1 font-semibold text-slate-800">{loan.tanggal_pinjam}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Tanggal Kembali</dt>
                <dd className="mt-1 font-semibold text-slate-800">{loan.tanggal_kembali || '-'}</dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap gap-2">
              {loan.status === 'Dipinjam' && (
                <button
                  type="button"
                  onClick={handleReturn}
                  disabled={busy}
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {busy ? 'Memproses...' : 'Kembalikan Buku'}
                </button>
              )}
              <button
                type="button"
                onClick={handleDelete}
                disabled={busy}
                className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
              >
                Hapus Peminjaman
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
