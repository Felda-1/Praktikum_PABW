import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'
import BookCover from '../components/BookCover'
import LoadingState from '../components/LoadingState'
import Pagination from '../components/Pagination'

export default function BooksPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const [books, setBooks] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState(location.state?.flash || '')

  useEffect(() => {
    if (location.state?.flash) {
      setNotice(location.state.flash)
      window.history.replaceState({}, document.title)
    }
  }, [location.state])

  useEffect(() => {
    const controller = new AbortController()
    async function loadBooks() {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (query) params.set('q', query)
        params.set('page', String(page))
        const response = await apiRequest(`/books?${params.toString()}`, { signal: controller.signal })
        setBooks(response?.data || [])
        setMeta(response?.meta || null)
      } catch (err) {
        if (err?.name !== 'AbortError') setError(err)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    loadBooks()
    return () => controller.abort()
  }, [query, page, reloadKey])

  const handleSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setQuery(searchInput.trim())
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-sky-600 px-6 py-8 text-white shadow-sm sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-100">Katalog Perpustakaan</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Temukan buku yang ingin kamu baca</h1>
        <p className="mt-2 max-w-2xl text-sm text-indigo-100">
          Jelajahi koleksi SiPustaka, lihat ketersediaan stok, dan ajukan peminjaman setelah login.
        </p>
      </section>

      {notice && (
        <Alert type="success" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearch} className="flex w-full max-w-xl gap-2">
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari judul, penulis, atau penerbit..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Cari
          </button>
        </form>

        {isAuthenticated && (
          <Link
            to="/books/new"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            + Tambah Buku
          </Link>
        )}
      </div>

      {loading && <LoadingState label="Memuat daftar buku..." />}

      {!loading && error && (
        <Alert type="error" title="Gagal memuat buku">
          <p>{error.message}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-3 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Coba lagi
          </button>
        </Alert>
      )}

      {!loading && !error && books.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-lg font-semibold text-slate-700">Belum ada buku</p>
          <p className="mt-1 text-sm text-slate-500">
            {query ? `Tidak ditemukan buku dengan kata kunci "${query}".` : 'Tambahkan buku pertama ke katalog.'}
          </p>
        </div>
      )}

      {!loading && !error && books.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <Link
                key={book.id}
                to={`/books/${book.id}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="h-44 overflow-hidden bg-slate-100">
                  <BookCover book={book} className="transition duration-300 group-hover:scale-[1.02]" />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="line-clamp-2 font-bold leading-snug text-slate-900 group-hover:text-indigo-700">
                      {book.judul}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        book.stok > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      Stok {book.stok}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{book.penulis}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {book.penerbit} · {book.tahun_terbit}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
