export default function LoadingState({ label = 'Memuat data...' }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 py-10 text-slate-500">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}
