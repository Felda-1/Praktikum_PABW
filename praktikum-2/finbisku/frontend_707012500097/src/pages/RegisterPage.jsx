import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'
import AuthShell from '../components/AuthShell'
import LoadingState from '../components/LoadingState'
import { useAuth } from '../context/AuthContext'
import { errorDetails, fieldError } from '../utils/format'

export default function RegisterPage() {
  const { register, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [error, setError] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <LoadingState label="Memeriksa sesi pengguna..." />
  if (isAuthenticated) return <Navigate to="/" replace />

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setErrors({})
    setSubmitting(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        password_confirmation: form.password_confirmation,
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err?.message || 'Registrasi gagal.')
      setErrors(err?.errors || {})
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Buat akun baru"
      subtitle="Registrasi publik otomatis mendapatkan role user."
      footer={
        <>
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-brown-700 hover:text-gold-600">
            Masuk
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        {error && <Alert type="error" message={error} details={errorDetails({ errors })} />}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="name" className="label-base">
              Nama lengkap
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={updateField('name')}
              placeholder="Contoh: Rina Pratama"
              className="input-base"
            />
            {fieldError(errors, 'name') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'name')}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="label-base">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={updateField('email')}
              placeholder="nama@email.com"
              className="input-base"
            />
            {fieldError(errors, 'email') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'email')}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className="label-base">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={updateField('password')}
                placeholder="Minimal 8 karakter"
                className="input-base"
              />
              {fieldError(errors, 'password') && (
                <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'password')}</p>
              )}
            </div>
            <div>
              <label htmlFor="password_confirmation" className="label-base">
                Konfirmasi password
              </label>
              <input
                id="password_confirmation"
                name="password_confirmation"
                type="password"
                autoComplete="new-password"
                value={form.password_confirmation}
                onChange={updateField('password_confirmation')}
                placeholder="Ulangi password"
                className="input-base"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Memproses...' : 'Registrasi'}
          </button>
        </form>
      </div>
    </AuthShell>
  )
}
