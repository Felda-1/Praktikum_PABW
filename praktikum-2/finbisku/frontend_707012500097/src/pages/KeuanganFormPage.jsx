import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import LoadingState from '../components/LoadingState'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { errorDetails, fieldError } from '../utils/format'

const today = new Date().toISOString().slice(0, 10)

const initialForm = {
  business_id: '',
  jenis: 'pemasukan',
  kategori: '',
  jumlah: '',
  tanggal: today,
  keterangan: '',
}

async function fetchAllBusinesses(token, signal) {
  const first = await apiRequest('/v1/businesses?page=1', { token, signal })
  let all = first?.data || []
  const lastPage = first?.last_page || 1
  for (let page = 2; page <= lastPage; page += 1) {
    const response = await apiRequest(`/v1/businesses?page=${page}`, { token, signal })
    all = all.concat(response?.data || [])
  }
  return all
}

export default function KeuanganFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [searchParams] = useSearchParams()
  const queryBusinessId = searchParams.get('business_id') || ''
  const { token } = useAuth()
  const navigate = useNavigate()

  const [businesses, setBusinesses] = useState([])
  const [form, setForm] = useState(initialForm)
  const [bukti, setBukti] = useState(null)
  const [preview, setPreview] = useState('')
  const [existingBukti, setExistingBukti] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [loadErrorStatus, setLoadErrorStatus] = useState(null)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) return undefined
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setLoadError('')
      setLoadErrorStatus(null)
      try {
        const allBusinesses = await fetchAllBusinesses(token, controller.signal)
        setBusinesses(allBusinesses)

        if (isEdit) {
          const response = await apiRequest(`/v1/keuangans/${id}`, {
            token,
            signal: controller.signal,
          })
          const item = response?.data
          if (item) {
            setForm({
              business_id: String(item.business_id || ''),
              jenis: item.jenis || 'pemasukan',
              kategori: item.kategori || '',
              jumlah: String(item.jumlah || ''),
              tanggal: item.tanggal || today,
              keterangan: item.keterangan || '',
            })
            setExistingBukti({ url: item.bukti_url || '', path: item.bukti || '' })
            setBusinesses((current) =>
              current.some((business) => business.id === item.business_id)
                ? current
                : [
                    ...current,
                    {
                      id: item.business_id,
                      nama: item.business_nama || `Usaha #${item.business_id}`,
                    },
                  ],
            )
          }
        } else {
          const firstId = allBusinesses[0]?.id ? String(allBusinesses[0].id) : ''
          const preselected =
            queryBusinessId && allBusinesses.some((business) => String(business.id) === queryBusinessId)
              ? queryBusinessId
              : firstId
          setForm((current) => ({ ...current, business_id: preselected }))
        }
      } catch (err) {
        if (err?.name === 'AbortError') return
        setLoadError(err?.message || 'Gagal memuat data form keuangan.')
        setLoadErrorStatus(err?.status || null)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [isEdit, id, token, queryBusinessId])

  useEffect(() => {
    if (!bukti || !bukti.type.startsWith('image/')) {
      setPreview('')
      return undefined
    }
    const url = URL.createObjectURL(bukti)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [bukti])

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleFileChange = (event) => {
    setBukti(event.target.files?.[0] || null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setErrors({})
    setSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('business_id', form.business_id)
      formData.append('jenis', form.jenis)
      formData.append('kategori', form.kategori)
      formData.append('jumlah', form.jumlah)
      formData.append('tanggal', form.tanggal)
      formData.append('keterangan', form.keterangan || '')
      if (bukti) formData.append('bukti', bukti)
      if (isEdit) formData.append('_method', 'PATCH')

      const response = await apiRequest(isEdit ? `/v1/keuangans/${id}` : '/v1/keuangans', {
        method: 'POST',
        body: formData,
        token,
      })

      navigate(`/keuangan/${response?.data?.id || id}`, {
        state: { notice: response?.message || 'Transaksi keuangan berhasil disimpan.' },
      })
    } catch (err) {
      setError(err?.message || 'Gagal menyimpan transaksi keuangan.')
      setErrors(err?.errors || {})
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState label="Memuat data keuangan..." />

  if (loadError) {
    return (
      <div className="space-y-4">
        <Link to="/keuangan" className="inline-flex items-center gap-2 text-sm font-semibold text-brown-600 hover:text-gold-600">
          <Icon name="arrowLeft" className="h-4 w-4" />
          Kembali ke daftar keuangan
        </Link>
        <div className="card p-6">
          <Alert
            type={loadErrorStatus === 403 ? 'warning' : 'error'}
            message={loadErrorStatus === 403 ? 'Akses ditolak (403)' : 'Gagal memuat keuangan'}
            details={[loadError]}
          />
        </div>
      </div>
    )
  }

  if (!isEdit && businesses.length === 0) {
    return (
      <div className="card p-6">
        <Alert
          type="warning"
          message="Belum ada usaha"
          details={['Tambahkan usaha terlebih dahulu sebelum mencatat transaksi keuangan.']}
        />
        <Link to="/businesses/new" className="btn-primary mt-4">
          <Icon name="plus" className="h-4 w-4" />
          Tambah Usaha
        </Link>
      </div>
    )
  }

  const existingIsImage = /\.(jpe?g|png)$/i.test(existingBukti?.path || '')

  return (
    <div>
      <Link
        to={isEdit ? `/keuangan/${id}` : '/keuangan'}
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-brown-600 hover:text-gold-600"
      >
        <Icon name="arrowLeft" className="h-4 w-4" />
        {isEdit ? 'Kembali ke detail keuangan' : 'Kembali ke daftar keuangan'}
      </Link>

      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">
          {isEdit ? 'Ubah Keuangan' : 'Tambah Keuangan'}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-brown-900 sm:text-3xl">
          {isEdit ? 'Perbarui transaksi keuangan' : 'Catat transaksi keuangan baru'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-brown-500">
          {isEdit
            ? 'Biarkan input bukti kosong jika tidak ingin mengganti berkas bukti lama.'
            : 'Pilih usaha terkait dan unggah berkas bukti berformat JPG, JPEG, PNG, atau PDF maksimal 2 MB.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate encType="multipart/form-data" className="card max-w-3xl p-5 sm:p-7">
        <div className="space-y-5">
          {error && <Alert type="error" message={error} details={errorDetails({ errors })} />}

          <div>
            <label htmlFor="business_id" className="label-base">
              Usaha
            </label>
            <select
              id="business_id"
              name="business_id"
              value={form.business_id}
              onChange={updateField('business_id')}
              className="input-base"
            >
              <option value="">Pilih usaha</option>
              {businesses.map((business) => (
                <option key={business.id} value={business.id}>
                  {business.nama}
                </option>
              ))}
            </select>
            {fieldError(errors, 'business_id') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">
                {fieldError(errors, 'business_id')}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="jenis" className="label-base">
                Jenis transaksi
              </label>
              <select id="jenis" name="jenis" value={form.jenis} onChange={updateField('jenis')} className="input-base">
                <option value="pemasukan">Pemasukan</option>
                <option value="pengeluaran">Pengeluaran</option>
              </select>
              {fieldError(errors, 'jenis') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'jenis')}</p>
              )}
            </div>

            <div>
              <label htmlFor="kategori" className="label-base">
                Kategori
              </label>
              <input
                id="kategori"
                name="kategori"
                value={form.kategori}
                onChange={updateField('kategori')}
                placeholder="Contoh: Penjualan"
                className="input-base"
              />
              {fieldError(errors, 'kategori') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'kategori')}</p>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="jumlah" className="label-base">
                Jumlah (Rp)
              </label>
              <input
                id="jumlah"
                name="jumlah"
                type="number"
                min="1"
                value={form.jumlah}
                onChange={updateField('jumlah')}
                placeholder="Contoh: 150000"
                className="input-base"
              />
              {fieldError(errors, 'jumlah') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'jumlah')}</p>
              )}
            </div>

            <div>
              <label htmlFor="tanggal" className="label-base">
                Tanggal
              </label>
              <input
                id="tanggal"
                name="tanggal"
                type="date"
                value={form.tanggal}
                onChange={updateField('tanggal')}
                className="input-base"
              />
              {fieldError(errors, 'tanggal') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'tanggal')}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="keterangan" className="label-base">
              Keterangan
            </label>
            <textarea
              id="keterangan"
              name="keterangan"
              rows={3}
              value={form.keterangan}
              onChange={updateField('keterangan')}
              placeholder="Catatan singkat transaksi (opsional)"
              className="input-base"
            />
            {fieldError(errors, 'keterangan') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'keterangan')}</p>
            )}
          </div>

          <div>
            <label htmlFor="bukti" className="label-base">
              Bukti transaksi {isEdit ? '(opsional)' : ''}
            </label>
            <input
              id="bukti"
              name="bukti"
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              onChange={handleFileChange}
              className="block w-full cursor-pointer rounded-xl border border-brown-200 bg-white text-sm text-brown-700 file:mr-4 file:border-0 file:bg-cream-100 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-brown-700 hover:file:bg-cream-200"
            />
            <p className="mt-1.5 text-xs text-brown-400">
              Format JPG, JPEG, PNG, atau PDF. Ukuran maksimal 2 MB.
            </p>
            {fieldError(errors, 'bukti') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'bukti')}</p>
            )}

            {preview && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-brown-500">Pratinjau bukti baru</p>
                <img
                  src={preview}
                  alt="Pratinjau bukti transaksi"
                  className="h-36 w-36 rounded-xl border border-brown-100 bg-cream-100 object-cover"
                />
              </div>
            )}

            {!preview && bukti && !bukti.type.startsWith('image/') && (
              <p className="mt-3 text-xs font-semibold text-brown-600">Berkas dipilih: {bukti.name}</p>
            )}

            {!preview && existingBukti?.url && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-brown-500">Bukti saat ini</p>
                {existingIsImage ? (
                  <img
                    src={existingBukti.url}
                    alt="Bukti transaksi saat ini"
                    className="h-36 w-36 rounded-xl border border-brown-100 bg-cream-100 object-cover"
                  />
                ) : (
                  <a
                    href={existingBukti.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-brown-100 bg-cream-50 px-3 py-2 text-xs font-semibold text-brown-700 hover:bg-cream-100"
                  >
                    <Icon name="receipt" className="h-4 w-4" />
                    {existingBukti.path?.split('/').pop() || 'Lihat bukti saat ini'}
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-brown-100 pt-5">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Keuangan'}
            </button>
            <Link to={isEdit ? `/keuangan/${id}` : '/keuangan'} className="btn-secondary">
              Batal
            </Link>
          </div>
        </div>
      </form>
    </div>
  )
}
