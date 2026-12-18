export default function BookCover({ book, className = '' }) {
  const coverUrl = book?.cover_url
  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt={`Sampul ${book.judul}`}
        className={`h-full w-full object-cover ${className}`}
        loading="lazy"
      />
    )
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 p-4 text-center ${className}`}
    >
      <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-lg font-bold text-indigo-600 shadow-sm">
        {book?.judul?.trim()?.charAt(0)?.toUpperCase() || 'B'}
      </span>
      <span className="line-clamp-3 text-xs font-semibold leading-snug text-indigo-800">
        {book?.judul || 'Tanpa judul'}
      </span>
    </div>
  )
}
