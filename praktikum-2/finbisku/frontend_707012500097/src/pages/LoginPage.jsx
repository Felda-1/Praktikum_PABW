import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'
import AuthShell from '../components/AuthShell'
import LoadingState from '../components/LoadingState'
import { useAuth } from '../context/AuthContext'
import { errorDetails, fieldError } from '../utils/format'

export default function LoginPage() {
  const { login, isAuthenticated, loading, bootError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <LoadingState label="Memeriksa sesi pengguna..." />
  if (isAuthenticated) return <Navigate to="/" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setErrors({})
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      const target = location.state?.from?.pathname || '/'
      navigate(target, { replace: true })
    } catch (err) {
      setError(err?.message || 'Login gagal.')
      setErrors(err?.errors || {})
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Masuk ke akun"
      subtitle="Gunakan email dan password yang sudah terdaftar."
      footer={
        <>
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-brown-700 hover:text-gold-600">
            Registrasi
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        {bootError && <Alert type="warning" message={bootError} />}
        {error && <Alert type="error" message={error} details={errorDetails({ errors })} />}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="label-base">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              className="input-base"
            />
            {fieldError(errors, 'email') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'email')}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="label-base">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan password"
              className="input-base"
            />
            {fieldError(errors, 'password') && (
              <p className="mt-1.5 text-sm font-medium text-red-600">{fieldError(errors, 'password')}</p>
            )}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="rounded-xl border border-brown-100 bg-cream-50 p-3 text-xs text-brown-500">
          <p className="font-semibold text-brown-700">Akun demo seeder</p>
          <p className="mt-1">Admin: demo@finbisku.id / password123</p>
          <p>User: user@finbisku.id / user123</p>
        </div>
      </div>
    </AuthShell>
  )
}
