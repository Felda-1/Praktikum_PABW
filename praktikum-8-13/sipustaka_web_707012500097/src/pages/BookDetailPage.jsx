import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'
import BookCover from '../components/BookCover'
import LoadingState from '../components/LoadingState'

export default function BookDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { token, isAuthenticated } = useAuth()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionError, setActionError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState(location.state?.flash || '')

  useEffect(() => {
    if (location.state?.flash) {
      setNotice(location.state.flash)
      window.history.replaceState({}, document.title)
    }
  }, [location.state])

  useEffect(() => {
    let active = true
    async function loadBook() {
      setLoading(true)
      setError(null)
      try {
        const response = await apiRequest(`/books/${id}`)
        if (active) setBook(response?.data || null)
      } catch (err) {
        if (active) setError(err)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadBook()
    return () => {
      active = false
    }
  }, [id])

  const handleDelete = async () => {
    if (!window.confirm(`Hapus buku "${book?.judul}"? Tindakan ini tidak dapat dibatalkan.`)) return
    setDeleting(true)
    setActionError('')
    try {
      await apiRequest(`/books/${id}`, { method: 'DELETE', token })
      navigate('/', { replace: true, state: { flash: 'Buku berhasil dihapus.' } })
    } catch (err) {
      setActionError(err?.message || 'Gagal menghapus buku.')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <LoadingState label="Memuat detail buku..." />

  if (error) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Alert type={error.status === 404 ? 'warning' : 'error'} title={error.status === 404 ? 'Buku tidak ditemukan' : 'Gagal memuat buku'}>
          {error.message}
        </Alert>
        <Link to="/" className="inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-800">
          ← Kembali ke katalog
        </Link>
      </div>
    )
  }

  if (!book) return null

  return (
    <div className="space-y-5">
      <Link to="/" className="inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-800">
        ← Kembali ke katalog
      </Link>

      {notice && (
        <Alert type="success" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}
      {actionError && (
        <Alert type="error" title="Gagal menghapus buku">
          {actionError}
        </Alert>
      )}

      <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 md:grid-cols-[240px_1fr]">
        <div className="mx-auto h-80 w-56 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
          <BookCover book={book} />
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Detail Buku</p>
              <h1 className="mt-1 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">{book.judul}</h1>
            </div>
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                book.stok > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}
            >
              {book.stok > 0 ? `Stok tersedia: ${book.stok}` : 'Stok habis'}
            </span>
          </div>

          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Penulis</dt>
              <dd className="mt-1 font-semibold text-slate-800">{book.penulis}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Penerbit</dt>
              <dd className="mt-1 font-semibold text-slate-800">{book.penerbit}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Tahun Terbit</dt>
              <dd className="mt-1 font-semibold text-slate-800">{book.tahun_terbit}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Stok</dt>
              <dd className="mt-1 font-semibold text-slate-800">{book.stok} eksemplar</dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-wrap gap-2 pt-7">
            {isAuthenticated ? (
              <>
                <Link
                  to={`/loans?book_id=${book.id}`}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                    book.stok > 0 ? 'bg-indigo-600 hover:bg-indigo-700' : 'pointer-events-none bg-slate-300'
                  }`}
                >
                  Pinjam Buku
                </Link>
                <Link
                  to={`/books/${book.id}/edit`}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  Edit Buku
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                >
                  {deleting ? 'Menghapus...' : 'Hapus Buku'}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                state={{ from: location }}
                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Login untuk meminjam
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
