export default function Alert({ type = 'error', title, children, onClose }) {
  const styles = {
    error: 'border-rose-200 bg-rose-50 text-rose-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    info: 'border-sky-200 bg-sky-50 text-sky-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
  }
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${styles[type] || styles.error}`} role="alert">
      <div className="flex items-start justify-between gap-4">
        <div>
          {title && <p className="mb-0.5 font-semibold">{title}</p>}
          <div>{children}</div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded px-1.5 text-lg leading-none opacity-60 hover:opacity-100"
            aria-label="Tutup pesan"
          >
            ×
          </button>
        )}
      </div>
    </div>
  )
}
