export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-gold-600">{eyebrow}</p>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight text-brown-900 sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-brown-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}
