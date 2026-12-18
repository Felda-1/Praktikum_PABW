import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'
import BookCover from '../components/BookCover'
import LoadingState from '../components/LoadingState'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'

const today = () => new Date().toISOString().slice(0, 10)

const emptyLoanForm = () => ({
  book_id: '',
  tanggal_pinjam: today(),
  tanggal_kembali: '',
  status: 'Dipinjam',
})

export default function LoansPage() {
  const { token } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [loans, setLoans] = useState([])
  const [meta, setMeta] = useState(null)
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [notice, setNotice] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLoan, setEditingLoan] = useState(null)
  const [form, setForm] = useState(emptyLoanForm())
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const loadLoans = useCallback(async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiRequest(`/loans?page=${page}`, { token, signal })
      setLoans(response?.data || [])
      setMeta(response?.meta || null)
    } catch (err) {
      if (err?.name !== 'AbortError') setError(err)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page, token])

  useEffect(() => {
    const controller = new AbortController()
    loadLoans(controller.signal)
    return () => controller.abort()
  }, [loadLoans, refreshKey])

  useEffect(() => {
    let active = true
    async function loadBooks() {
      try {
        const response = await apiRequest('/books?page=1', { token })
        if (active) setBooks(response?.data || [])
      } catch {
        if (active) setBooks([])
      }
    }
    loadBooks()
    return () => {
      active = false
    }
  }, [token])

  useEffect(() => {
    const bookId = searchParams.get('book_id')
    if (!bookId || books.length === 0) return
    setEditingLoan(null)
    setForm({ ...emptyLoanForm(), book_id: bookId })
    setErrors({})
    setFormError('')
    setModalOpen(true)
    setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams, books])

  const openCreate = () => {
    setEditingLoan(null)
    setForm(emptyLoanForm())
    setErrors({})
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (loan) => {
    setEditingLoan(loan)
    setForm({
      book_id: loan.book_id,
      tanggal_pinjam: loan.tanggal_pinjam || today(),
      tanggal_kembali: loan.tanggal_kembali || '',
      status: loan.status || 'Dipinjam',
    })
    setErrors({})
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return
    setModalOpen(false)
    setEditingLoan(null)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setFormError('')
    const payload = {
      book_id: Number(form.book_id),
      tanggal_pinjam: form.tanggal_pinjam,
      tanggal_kembali: form.tanggal_kembali || null,
      status: form.status,
    }
    try {
      const response = await apiRequest(editingLoan ? `/loans/${editingLoan.id}` : '/loans', {
        method: editingLoan ? 'PATCH' : 'POST',
        body: payload,
        token,
      })
      setNotice(response?.message || (editingLoan ? 'Peminjaman berhasil diperbarui.' : 'Peminjaman berhasil ditambahkan.'))
      setModalOpen(false)
      setEditingLoan(null)
      setRefreshKey((key) => key + 1)
    } catch (err) {
      setErrors(err?.errors || {})
      setFormError(err?.message || 'Gagal menyimpan peminjaman.')
    } finally {
      setSaving(false)
    }
  }

  const handleReturn = async (loan) => {
    setBusyId(loan.id)
    setNotice('')
    setError(null)
    const returnDate = today() < loan.tanggal_pinjam ? loan.tanggal_pinjam : today()
    try {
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
      setNotice(response?.message || 'Buku berhasil dikembalikan.')
      setRefreshKey((key) => key + 1)
    } catch (err) {
      setError(err)
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (loan) => {
    if (!window.confirm(`Hapus peminjaman "${loan.book?.judul || 'buku'}"?`)) return
    setBusyId(loan.id)
    setNotice('')
    setError(null)
    try {
      const response = await apiRequest(`/loans/${loan.id}`, { method: 'DELETE', token })
      setNotice(response?.message || 'Peminjaman berhasil dihapus.')
      setRefreshKey((key) => key + 1)
    } catch (err) {
      setError(err)
    } finally {
      setBusyId(null)
    }
  }

  const fieldError = (name) => errors?.[name]?.[0]

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Peminjaman Saya</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Daftar Peminjaman</h1>
          <p className="mt-1 text-sm text-slate-500">Kelola peminjaman buku milik akun Anda.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          + Tambah Peminjaman
        </button>
      </div>

      {notice && (
        <Alert type="success" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}
      {error && (
        <Alert type={error.status === 403 ? 'warning' : 'error'} title={error.status === 403 ? 'Akses ditolak (403)' : 'Terjadi kesalahan'}>
          {error.message}
        </Alert>
      )}

      {loading && <LoadingState label="Memuat peminjaman..." />}

      {!loading && !error && loans.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-lg font-semibold text-slate-700">Belum ada peminjaman</p>
          <p className="mt-1 text-sm text-slate-500">Pilih buku dari katalog lalu ajukan peminjaman.</p>
          <Link to="/" className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Lihat Katalog
          </Link>
        </div>
      )}

      {!loading && !error && loans.length > 0 && (
        <div className="grid gap-4">
          {loans.map((loan) => (
            <div key={loan.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <BookCover book={loan.book} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-bold text-slate-900">{loan.book?.judul || 'Buku tidak ditemukan'}</h2>
                      <p className="mt-0.5 text-sm text-slate-500">{loan.book?.penulis || '-'}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        loan.status === 'Dikembalikan'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {loan.status}
                    </span>
                  </div>
                  <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                    <p><span className="font-semibold text-slate-700">Tanggal pinjam:</span> {loan.tanggal_pinjam}</p>
                    <p><span className="font-semibold text-slate-700">Tanggal kembali:</span> {loan.tanggal_kembali || '-'}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link to={`/loans/${loan.id}`} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      Detail
                    </Link>
                    {loan.status === 'Dipinjam' && (
                      <button
                        type="button"
                        onClick={() => handleReturn(loan)}
                        disabled={busyId === loan.id}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {busyId === loan.id ? 'Memproses...' : 'Kembalikan'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(loan)}
                      className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(loan)}
                      disabled={busyId === loan.id}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editingLoan ? 'Edit Peminjaman' : 'Tambah Peminjaman'}
        onClose={closeModal}
      >
        {formError && (
          <div className="mb-4">
            <Alert type="error" title="Gagal menyimpan peminjaman">
              {formError}
            </Alert>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="book_id" className="mb-1 block text-sm font-semibold text-slate-700">Buku</label>
            <select id="book_id" name="book_id" value={form.book_id} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100">
              <option value="">Pilih buku</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>{book.judul} (stok {book.stok})</option>
              ))}
            </select>
            {fieldError('book_id') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('book_id')}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tanggal_pinjam" className="mb-1 block text-sm font-semibold text-slate-700">Tanggal Pinjam</label>
              <input id="tanggal_pinjam" name="tanggal_pinjam" type="date" value={form.tanggal_pinjam} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
              {fieldError('tanggal_pinjam') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('tanggal_pinjam')}</p>}
            </div>
            <div>
              <label htmlFor="tanggal_kembali" className="mb-1 block text-sm font-semibold text-slate-700">Tanggal Kembali</label>
              <input id="tanggal_kembali" name="tanggal_kembali" type="date" value={form.tanggal_kembali} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
              {fieldError('tanggal_kembali') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('tanggal_kembali')}</p>}
            </div>
          </div>
          <div>
            <label htmlFor="status" className="mb-1 block text-sm font-semibold text-slate-700">Status</label>
            <select id="status" name="status" value={form.status} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100">
              <option value="Dipinjam">Dipinjam</option>
              <option value="Dikembalikan">Dikembalikan</option>
            </select>
            {fieldError('status') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('status')}</p>}
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button type="submit" disabled={saving} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Menyimpan...' : editingLoan ? 'Simpan Perubahan' : 'Simpan Peminjaman'}
            </button>
            <button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Batal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
