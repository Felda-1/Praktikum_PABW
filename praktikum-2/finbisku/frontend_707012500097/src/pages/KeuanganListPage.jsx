import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatRupiah } from '../utils/format'

export default function KeuanganListPage() {
  const { token } = useAuth()
  const location = useLocation()
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({ currentPage: 1, lastPage: 1, from: 0, to: 0, total: 0 })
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
        const response = await apiRequest(`/v1/keuangans?page=${page}`, {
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
        setError(err?.message || 'Gagal memuat data keuangan.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [token, page, reloadKey])

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus transaksi ${item.kategori} sebesar ${formatRupiah(item.jumlah)}?`)) return
    setNotice('')
    setError('')
    try {
      const response = await apiRequest(`/v1/keuangans/${item.id}`, { method: 'DELETE', token })
      setNotice(response?.message || 'Transaksi keuangan berhasil dihapus.')
      setReloadKey((value) => value + 1)
    } catch (err) {
      setError(err?.message || 'Gagal menghapus transaksi keuangan.')
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Keuangan"
        title="Daftar Keuangan"
        description="Catat pemasukan dan pengeluaran usaha. Data keuangan terhubung ke usaha melalui relasi business_id."
        action={
          <Link to="/keuangan/new" className="btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            Tambah Keuangan
          </Link>
        }
      />

      {notice && <Alert type="success" message={notice} className="mb-4" />}
      {error && <Alert type="error" message={error} className="mb-4" />}

      <div className="card p-4 sm:p-5">
        {loading ? (
          <LoadingState label="Memuat data keuangan..." />
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-brown-200 bg-cream-50 p-10 text-center">
            <p className="text-base font-bold text-brown-800">Belum ada transaksi keuangan</p>
            <p className="mt-1 text-sm text-brown-500">
              Catat pemasukan atau pengeluaran pertama untuk usaha Anda.
            </p>
            <Link to="/keuangan/new" className="btn-primary mt-4">
              <Icon name="plus" className="h-4 w-4" />
              Tambah Keuangan
            </Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-brown-100">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-cream-100 text-xs uppercase tracking-wider text-brown-500">
                  <tr>
                    <th className="px-4 py-3 font-bold">Tanggal</th>
                    <th className="px-4 py-3 font-bold">Usaha</th>
                    <th className="px-4 py-3 font-bold">Kategori</th>
                    <th className="px-4 py-3 font-bold">Jenis</th>
                    <th className="px-4 py-3 text-right font-bold">Jumlah</th>
                    <th className="px-4 py-3 font-bold">Bukti</th>
                    <th className="px-4 py-3 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brown-100">
                  {items.map((item) => (
                    <tr key={item.id} className="transition hover:bg-cream-50">
                      <td className="whitespace-nowrap px-4 py-3 text-brown-600">
                        {formatDate(item.tanggal)}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/businesses/${item.business_id}`}
                          className="font-semibold text-brown-900 hover:text-gold-600"
                        >
                          {item.business_nama || '-'}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brown-800">{item.kategori}</p>
                        {item.keterangan && (
                          <p className="mt-0.5 max-w-[220px] truncate text-xs text-brown-400">
                            {item.keterangan}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            item.jenis === 'pemasukan'
                              ? 'badge-gold capitalize'
                              : 'inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold capitalize text-red-700'
                          }
                        >
                          {item.jenis}
                        </span>
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-3 text-right font-extrabold ${
                          item.jenis === 'pemasukan' ? 'text-brown-700' : 'text-red-700'
                        }`}
                      >
                        {item.jenis === 'pemasukan' ? '+' : '-'}
                        {formatRupiah(item.jumlah)}
                      </td>
                      <td className="px-4 py-3">
                        {item.bukti_url ? (
                          <a
                            href={item.bukti_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brown-700 hover:text-gold-600"
                          >
                            <Icon name="eye" className="h-4 w-4" />
                            Lihat
                          </a>
                        ) : (
                          <span className="text-xs text-brown-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/keuangan/${item.id}`}
                            className="rounded-lg p-2 text-brown-500 hover:bg-cream-100 hover:text-brown-800"
                            title="Lihat detail"
                          >
                            <Icon name="eye" className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/keuangan/${item.id}/edit`}
                            className="rounded-lg p-2 text-brown-500 hover:bg-cream-100 hover:text-brown-800"
                            title="Ubah transaksi"
                          >
                            <Icon name="edit" className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50 hover:text-red-700"
                            title="Hapus transaksi"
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
