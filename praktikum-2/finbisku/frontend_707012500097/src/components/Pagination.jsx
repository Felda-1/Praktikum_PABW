export default function Pagination({ currentPage, lastPage, from, to, total, onPageChange }) {
  if (!lastPage || lastPage <= 1) {
    return total > 0 ? (
      <p className="text-sm text-brown-500">Menampilkan {from ?? 0}–{to ?? 0} dari {total} data</p>
    ) : null
  }

  const pages = []
  const start = Math.max(1, currentPage - 2)
  const end = Math.min(lastPage, currentPage + 2)
  for (let page = start; page <= end; page += 1) pages.push(page)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-brown-500">
        Menampilkan {from ?? 0}–{to ?? 0} dari {total} data
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="rounded-lg border border-brown-200 bg-white px-3 py-1.5 text-sm font-semibold text-brown-700 hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sebelumnya
        </button>
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`min-w-9 rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
              page === currentPage
                ? 'border-brown-700 bg-brown-700 text-cream-50'
                : 'border-brown-200 bg-white text-brown-700 hover:bg-cream-100'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
          className="rounded-lg border border-brown-200 bg-white px-3 py-1.5 text-sm font-semibold text-brown-700 hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>
    </div>
  )
}
