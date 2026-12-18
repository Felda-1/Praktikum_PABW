const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8012/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, message, errors = {}, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors || {}
    this.data = data
  }
}

const defaultMessage = (status) => {
  if (status === 401) return 'Sesi tidak valid atau telah berakhir. Silakan login kembali.'
  if (status === 403) return 'Anda tidak memiliki hak akses untuk tindakan ini.'
  if (status === 404) return 'Data tidak ditemukan.'
  if (status === 409) return 'Terjadi konflik data. Muat ulang halaman lalu coba lagi.'
  if (status === 422) return 'Data yang dikirim tidak valid. Periksa kembali isian Anda.'
  if (status >= 500) return 'Terjadi kesalahan pada server. Coba beberapa saat lagi.'
  return 'Permintaan tidak dapat diproses.'
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token, headers = {}, signal } = options
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const requestHeaders = { Accept: 'application/json', ...headers }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`
  }

  let payload = body
  if (body !== undefined && body !== null && !isFormData && typeof body !== 'string') {
    requestHeaders['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const url = `${API_URL}${path.startsWith('/') ? path : `/${path}`}`
  let response
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: payload,
      signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new ApiError(
      0,
      'Tidak dapat terhubung ke server SiPustaka. Pastikan backend API berjalan.',
      {},
      null,
    )
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  if (!response.ok) {
    const message = data?.message || defaultMessage(response.status)
    if (response.status === 401) {
      window.dispatchEvent(new Event('sipustaka:unauthorized'))
    }
    throw new ApiError(response.status, message, data?.errors || {}, data)
  }

  return data
}

export { API_URL }
