import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'
import BookCover from '../components/BookCover'
import LoadingState from '../components/LoadingState'

const emptyForm = {
  judul: '',
  penulis: '',
  penerbit: '',
  tahun_terbit: new Date().getFullYear(),
  stok: 1,
}

export default function BookFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { token } = useAuth()
  const [form, setForm] = useState(emptyForm)
  const [existingBook, setExistingBook] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')

  useEffect(() => {
    if (!isEdit) return
    let active = true
    async function loadBook() {
      setLoading(true)
      try {
        const response = await apiRequest(`/books/${id}`)
        const book = response?.data
        if (active && book) {
          setExistingBook(book)
          setForm({
            judul: book.judul || '',
            penulis: book.penulis || '',
            penerbit: book.penerbit || '',
            tahun_terbit: book.tahun_terbit || '',
            stok: book.stok ?? 0,
          })
        }
      } catch (err) {
        if (active) setGeneralError(err?.message || 'Gagal memuat data buku.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadBook()
    return () => {
      active = false
    }
  }, [id, isEdit])

  useEffect(() => {
    if (!coverFile) {
      setPreviewUrl(null)
      return undefined
    }
    const url = URL.createObjectURL(coverFile)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [coverFile])

  const previewBook = useMemo(
    () => ({
      judul: form.judul || existingBook?.judul || 'Pratinjau sampul',
      cover_url: previewUrl || existingBook?.cover_url || null,
    }),
    [form.judul, existingBook, previewUrl],
  )

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null
    setCoverFile(file)
    setErrors((current) => ({ ...current, cover: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setGeneralError('')

    const payload = new FormData()
    payload.append('judul', form.judul)
    payload.append('penulis', form.penulis)
    payload.append('penerbit', form.penerbit)
    payload.append('tahun_terbit', String(form.tahun_terbit))
    payload.append('stok', String(form.stok))
    if (coverFile) payload.append('cover', coverFile)
    if (isEdit) payload.append('_method', 'PATCH')

    try {
      const response = await apiRequest(isEdit ? `/books/${id}` : '/books', {
        method: 'POST',
        body: payload,
        token,
      })
      navigate(`/books/${response?.data?.id || id}`, {
        replace: true,
        state: { flash: response?.message || (isEdit ? 'Buku berhasil diperbarui.' : 'Buku berhasil ditambahkan.') },
      })
    } catch (err) {
      setErrors(err?.errors || {})
      setGeneralError(err?.message || 'Gagal menyimpan buku.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingState label="Memuat data buku..." />

  const fieldError = (name) => errors?.[name]?.[0]

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to={isEdit ? `/books/${id}` : '/'} className="inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-800">
        ← {isEdit ? 'Kembali ke detail buku' : 'Kembali ke katalog'}
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          {isEdit ? 'Ubah Data Buku' : 'Buku Baru'}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">{isEdit ? 'Edit Buku' : 'Tambah Buku'}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Isi data buku dengan lengkap. Sampul bersifat opsional dengan format JPG, JPEG, atau PNG maksimal 2 MB.
        </p>

        {generalError && (
          <div className="mt-4">
            <Alert type="error" title="Gagal menyimpan buku">
              {generalError}
            </Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 grid gap-6 md:grid-cols-[200px_1fr]">
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Pratinjau Sampul</p>
            <div className="h-64 w-44 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
              <BookCover book={previewBook} />
            </div>
            <label className="mt-3 block">
              <span className="mb-1 block text-xs font-medium text-slate-500">Pilih file sampul</span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                className="block w-full text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </label>
            {coverFile && <p className="mt-1 truncate text-xs text-slate-500">{coverFile.name}</p>}
            {fieldError('cover') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('cover')}</p>}
          </div>

          <div className="grid gap-4">
            <div>
              <label htmlFor="judul" className="mb-1 block text-sm font-semibold text-slate-700">Judul</label>
              <input id="judul" name="judul" value={form.judul} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
              {fieldError('judul') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('judul')}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="penulis" className="mb-1 block text-sm font-semibold text-slate-700">Penulis</label>
                <input id="penulis" name="penulis" value={form.penulis} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
                {fieldError('penulis') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('penulis')}</p>}
              </div>
              <div>
                <label htmlFor="penerbit" className="mb-1 block text-sm font-semibold text-slate-700">Penerbit</label>
                <input id="penerbit" name="penerbit" value={form.penerbit} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
                {fieldError('penerbit') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('penerbit')}</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tahun_terbit" className="mb-1 block text-sm font-semibold text-slate-700">Tahun Terbit</label>
                <input id="tahun_terbit" name="tahun_terbit" type="number" min="1900" max="2100" value={form.tahun_terbit} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
                {fieldError('tahun_terbit') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('tahun_terbit')}</p>}
              </div>
              <div>
                <label htmlFor="stok" className="mb-1 block text-sm font-semibold text-slate-700">Stok</label>
                <input id="stok" name="stok" type="number" min="0" value={form.stok} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
                {fieldError('stok') && <p className="mt-1 text-xs font-medium text-rose-600">{fieldError('stok')}</p>}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Buku'}
              </button>
              <Link
                to={isEdit ? `/books/${id}` : '/'}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Batal
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
