export function formatRupiah(value) {
  const number = Number(value || 0)
  return `Rp ${number.toLocaleString('id-ID')}`
}

export function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
}

export function fieldError(errors, field) {
  const value = errors?.[field]
  if (!value) return ''
  return Array.isArray(value) ? value[0] : String(value)
}

export function errorDetails(error) {
  if (!error?.errors) return []
  return Object.values(error.errors).flat().filter(Boolean)
}
