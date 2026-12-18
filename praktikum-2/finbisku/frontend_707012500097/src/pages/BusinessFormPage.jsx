import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import LoadingState from '../components/LoadingState'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { errorDetails, fieldError } from '../utils/format'

const JENIS = ['Kuliner', 'Minuman', 'Fashion', 'Jasa', 'Lainnya']

const initialForm = {
  nama: '',
  jenis: 'Kuliner',
  kota: '',
  alamat: '',
  no_telepon: '',
  email: '',
  deskripsi: '',
}

export default function BusinessFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { token } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [foto, setFoto] = useState(null)
  const [preview, setPreview] = useState('')
  const [existingPhoto, setExistingPhoto] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState('')
  const [loadErrorStatus, setLoadErrorStatus] = useState(null)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isEdit || !token) return undefined
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setLoadError('')
      setLoadErrorStatus(null)
      try {
        const response = await apiRequest(`/v1/businesses/${id}`, {
          token,
          signal: controller.signal,
        })
        const item = response?.data
        if (item) {
          setForm({
            nama: item.nama || '',
            jenis: item.jenis || 'Kuliner',
            kota: item.kota || '',
            alamat: item.alamat || '',
            no_telepon: item.no_telepon || '',
            email: item.email || '',
            deskripsi: item.deskripsi || '',
          })
          setExistingPhoto(item.foto_url || '')
        }
      } catch (err) {
        if (err?.name === 'AbortError') return
        setLoadError(err?.message || 'Gagal memuat data usaha.')
        setLoadErrorStatus(err?.status || null)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [isEdit, id, token])

  useEffect(() => {
    if (!foto) {
      setPreview('')
      return undefined
    }
    const url = URL.createObjectURL(foto)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [foto])

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null
    setFoto(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setErrors({})
    setSubmitting(true)

    try {
      const formData = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value ?? '')
      })
      if (foto) formData.append('foto', foto)
      if (isEdit) formData.append('_method', 'PATCH')

      const response = await apiRequest(isEdit ? `/v1/businesses/${id}` : '/v1/businesses', {
        method: 'POST',
        body: formData,
        token,
      })

      navigate(`/businesses/${response?.data?.id || id}`, {
        state: { notice: response?.message || 'Usaha berhasil disimpan.' },
      })
    } catch (err) {
      setError(err?.message || 'Gagal menyimpan usaha.')
      setErrors(err?.errors || {})
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState label="Memuat data usaha..." />

  if (loadError) {
    return (
      <div className="space-y-4">
        <Link to="/businesses" className="inline-flex items-center gap-2 text-sm font-semibold text-brown-600 hover:text-gold-600">
          <Icon name="arrowLeft" className="h-4 w-4" />
          Kembali ke daftar usaha
        </Link>
        <div className="card p-6">
          <Alert
            type={loadErrorStatus === 403 ? 'warning' : 'error'}
            message={loadErrorStatus === 403 ? 'Akses ditolak (403)' : 'Gagal memuat usaha'}
            details={[loadError]}
          />
        </div>
      </div>
    )
  }

  const photoPreview = preview || existingPhoto

  return (
    <div>
      <Link
        to={isEdit ? `/businesses/${id}` : '/businesses'}
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-brown-600 hover:text-gold-600"
      >
        <Icon name="arrowLeft" className="h-4 w-4" />
        {isEdit ? 'Kembali ke detail usaha' : 'Kembali ke daftar usaha'}
      </Link>

      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">
          {isEdit ? 'Ubah Usaha' : 'Tambah Usaha'}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-brown-900 sm:text-3xl">
          {isEdit ? 'Perbarui data usaha' : 'Daftarkan usaha baru'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-brown-500">
          {isEdit
            ? 'Biarkan input foto kosong jika tidak ingin mengganti foto lama.'
            : 'Lengkapi data usaha dan unggah foto usaha berformat JPG, JPEG, atau PNG maksimal 2 MB.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate encType="multipart/form-data" className="card max-w-3xl p-5 sm:p-7">
        <div className="space-y-5">
          {error && <Alert type="error" message={error} details={errorDetails({ errors })} />}

          <div>
            <label htmlFor="nama" className="label-base">
              Nama usaha
            </label>
            <input
              id="nama"
              name="nama"
              value={form.nama}
              onChange={updateField('nama')}
              placeholder="Contoh: Kopi Senja"
              className="input-base"
            />
            {fieldError(errors, 'nama') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'nama')}</p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="jenis" className="label-base">
                Jenis usaha
              </label>
              <select id="jenis" name="jenis" value={form.jenis} onChange={updateField('jenis')} className="input-base">
                {JENIS.map((jenis) => (
                  <option key={jenis} value={jenis}>
                    {jenis}
                  </option>
                ))}
              </select>
              {fieldError(errors, 'jenis') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'jenis')}</p>
              )}
            </div>

            <div>
              <label htmlFor="kota" className="label-base">
                Kota
              </label>
              <input
                id="kota"
                name="kota"
                value={form.kota}
                onChange={updateField('kota')}
                placeholder="Contoh: Bandung"
                className="input-base"
              />
              {fieldError(errors, 'kota') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'kota')}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="alamat" className="label-base">
              Alamat
            </label>
            <input
              id="alamat"
              name="alamat"
              value={form.alamat}
              onChange={updateField('alamat')}
              placeholder="Alamat lengkap usaha"
              className="input-base"
            />
            {fieldError(errors, 'alamat') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'alamat')}</p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="no_telepon" className="label-base">
                Nomor telepon
              </label>
              <input
                id="no_telepon"
                name="no_telepon"
                value={form.no_telepon}
                onChange={updateField('no_telepon')}
                placeholder="Contoh: 081234567890"
                className="input-base"
              />
              {fieldError(errors, 'no_telepon') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'no_telepon')}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="label-base">
                Email usaha
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={updateField('email')}
                placeholder="nama@usaha.id"
                className="input-base"
              />
              {fieldError(errors, 'email') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'email')}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="deskripsi" className="label-base">
              Deskripsi
            </label>
            <textarea
              id="deskripsi"
              name="deskripsi"
              rows={3}
              value={form.deskripsi}
              onChange={updateField('deskripsi')}
              placeholder="Ceritakan singkat usahamu"
              className="input-base"
            />
            {fieldError(errors, 'deskripsi') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'deskripsi')}</p>
            )}
          </div>

          <div>
            <label htmlFor="foto" className="label-base">
              Foto usaha {isEdit ? '(opsional)' : ''}
            </label>
            <input
              id="foto"
              name="foto"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handleFileChange}
              className="block w-full cursor-pointer rounded-xl border border-brown-200 bg-white text-sm text-brown-700 file:mr-4 file:border-0 file:bg-cream-100 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-brown-700 hover:file:bg-cream-200"
            />
            <p className="mt-1.5 text-xs text-brown-400">Format JPG, JPEG, atau PNG. Ukuran maksimal 2 MB.</p>
            {fieldError(errors, 'foto') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'foto')}</p>
            )}

            {photoPreview && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-brown-500">
                  {preview ? 'Pratinjau foto baru' : 'Foto saat ini'}
                </p>
                <img
                  src={photoPreview}
                  alt="Pratinjau foto usaha"
                  className="h-36 w-36 rounded-xl border border-brown-100 bg-cream-100 object-cover"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-brown-100 pt-5">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Usaha'}
            </button>
            <Link to={isEdit ? `/businesses/${id}` : '/businesses'} className="btn-secondary">
              Batal
            </Link>
          </div>
        </div>
      </form>
    </div>
  )
}
