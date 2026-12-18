import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function BusinessListPage() {
  const { token } = useAuth()
  const location = useLocation()
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({ currentPage: 1, lastPage: 1, from: 0, to: 0, total: 0 })
  const [searchInput, setSearchInput] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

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
      try {
        const params = new URLSearchParams({ page: String(page) })
        if (q) params.set('q', q)
        const response = await apiRequest(`/v1/businesses?${params.toString()}`, {
          token,
          signal: controller.signal,
        })
        setItems(response?.data || [])
        setMeta({
          currentPage: response?.current_page || 1,
          lastPage: response?.last_page || 1,
          from: response?.from || 0,
          to: response?.to || 0,
          total: response?.total || 0,
        })
      } catch (err) {
        if (err?.name === 'AbortError') return
        setError(err?.message || 'Gagal memuat daftar usaha.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [token, q, page, reloadKey])

  const handleSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setQ(searchInput.trim())
  }

  const resetSearch = () => {
    setSearchInput('')
    setQ('')
    setPage(1)
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus usaha "${item.nama}"? Transaksi terkait juga akan terhapus.`)) return
    setNotice('')
    setError('')
    try {
      const response = await apiRequest(`/v1/businesses/${item.id}`, { method: 'DELETE', token })
      setNotice(response?.message || 'Usaha berhasil dihapus.')
      setReloadKey((value) => value + 1)
    } catch (err) {
      setError(err?.message || 'Gagal menghapus usaha.')
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Business"
        title="Daftar Usaha"
        description="Kelola profil usaha UMKM. Setiap usaha terhubung dengan data keuangan berdasarkan relasi database."
        action={
          <Link to="/businesses/new" className="btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            Tambah Usaha
          </Link>
        }
      />

      {notice && <Alert type="success" message={notice} className="mb-4" />}
      {error && <Alert type="error" message={error} className="mb-4" />}

      <div className="card p-4 sm:p-5">
        <form onSubmit={handleSearch} className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-brown-400">
              <Icon name="search" className="h-4 w-4" />
            </span>
            <input
              name="q"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Cari nama, jenis, atau kota usaha..."
              className="input-base pl-9"
            />
          </div>
          <button type="submit" className="btn-secondary">
            Cari
          </button>
          {(q || searchInput) && (
            <button type="button" onClick={resetSearch} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-brown-500 hover:bg-cream-100">
              Reset
            </button>
          )}
        </form>

        {loading ? (
          <LoadingState label="Memuat daftar usaha..." />
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-brown-200 bg-cream-50 p-10 text-center">
            <p className="text-base font-bold text-brown-800">Belum ada usaha yang ditemukan</p>
            <p className="mt-1 text-sm text-brown-500">
              {q ? 'Coba kata kunci lain atau reset pencarian.' : 'Tambahkan usaha pertama untuk mulai mencatat keuangan.'}
            </p>
            {!q && (
              <Link to="/businesses/new" className="btn-primary mt-4">
                <Icon name="plus" className="h-4 w-4" />
                Tambah Usaha
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-brown-100">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-cream-100 text-xs uppercase tracking-wider text-brown-500">
                  <tr>
                    <th className="px-4 py-3 font-bold">Usaha</th>
                    <th className="px-4 py-3 font-bold">Jenis</th>
                    <th className="px-4 py-3 font-bold">Kota</th>
                    <th className="px-4 py-3 font-bold">Transaksi</th>
                    <th className="px-4 py-3 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brown-100">
                  {items.map((item) => (
                    <tr key={item.id} className="transition hover:bg-cream-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.foto_url ? (
                            <img
                              src={item.foto_url}
                              alt={item.nama}
                              className="h-12 w-12 rounded-xl border border-brown-100 object-cover"
                            />
                          ) : (
                            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream-100 text-lg font-extrabold text-brown-600">
                              {item.nama?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          )}
                          <div>
                            <Link
                              to={`/businesses/${item.id}`}
                              className="font-bold text-brown-900 hover:text-gold-600"
                            >
                              {item.nama}
                            </Link>
                            <p className="text-xs text-brown-400">Usaha #{item.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge-gold">{item.jenis}</span>
                      </td>
                      <td className="px-4 py-3 text-brown-600">{item.kota}</td>
                      <td className="px-4 py-3">
                        <span className="badge-neutral">{item.transactions_count} transaksi</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/businesses/${item.id}`}
                            className="rounded-lg p-2 text-brown-500 hover:bg-cream-100 hover:text-brown-800"
                            title="Lihat detail"
                          >
                            <Icon name="eye" className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/businesses/${item.id}/edit`}
                            className="rounded-lg p-2 text-brown-500 hover:bg-cream-100 hover:text-brown-800"
                            title="Ubah usaha"
                          >
                            <Icon name="edit" className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50 hover:text-red-700"
                            title="Hapus usaha"
                          >
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4">
              <Pagination
                currentPage={meta.currentPage}
                lastPage={meta.lastPage}
                from={meta.from}
                to={meta.to}
                total={meta.total}
                onPageChange={(nextPage) => setPage(nextPage)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
