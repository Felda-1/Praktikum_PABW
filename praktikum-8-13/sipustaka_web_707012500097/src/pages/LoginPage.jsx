import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})
    setGeneralError('')
    try {
      await login(form.email.trim(), form.password)
      const from = location.state?.from
      const target = from ? `${from.pathname || ''}${from.search || ''}` : '/'
      navigate(target || '/', { replace: true })
    } catch (err) {
      setErrors(err?.errors || {})
      setGeneralError(err?.message || 'Login gagal.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Selamat datang kembali</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Login SiPustaka</h1>
        <p className="mt-1 text-sm text-slate-500">Masuk untuk meminjam buku dan mengelola katalog.</p>

        {generalError && (
          <div className="mt-5">
            <Alert type="error" title="Login gagal">
              {generalError}
            </Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-semibold text-slate-700">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              placeholder="nama@example.com"
            />
            {errors?.email?.[0] && <p className="mt-1 text-xs font-medium text-rose-600">{errors.email[0]}</p>}
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-semibold text-slate-700">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              placeholder="Masukkan password"
            />
            {errors?.password?.[0] && <p className="mt-1 text-xs font-medium text-rose-600">{errors.password[0]}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Memproses...' : 'Login'}
          </button>
        </form>

        <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
          <p className="font-semibold text-slate-600">Akun uji seeder</p>
          <p className="mt-1">user1@example.com / password123</p>
          <p>user2@example.com / password123</p>
        </div>

        <p className="mt-5 text-center text-sm text-slate-500">
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-800">
            Registrasi
          </Link>
        </p>
      </div>
    </div>
  )
}
