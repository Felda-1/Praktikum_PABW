export default function LoadingState({ label = 'Memuat data...' }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-brown-500">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brown-200 border-t-brown-700" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}
