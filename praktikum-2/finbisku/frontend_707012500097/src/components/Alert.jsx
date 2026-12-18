export default function Alert({ type = 'info', message, details, className = '' }) {
  if (!message && (!details || details.length === 0)) return null

  const tone = {
    success: 'border-gold-200 bg-gold-100 text-gold-600',
    error: 'border-red-200 bg-red-50 text-red-700',
    warning: 'border-gold-200 bg-gold-100 text-gold-600',
    info: 'border-brown-100 bg-cream-100 text-brown-800',
  }[type] || 'border-brown-100 bg-cream-100 text-brown-800'

  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${tone} ${className}`} role="alert">
      {message && <p className="font-semibold">{message}</p>}
      {details && details.length > 0 && (
        <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs font-medium">
          {details.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
