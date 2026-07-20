import { Link } from 'react-router-dom';

export default function ProductCard({
  imageSrc,
  title,
  condition = 'Like new',
  location = 'Maadi',
  description,
  detailTo,
  onEdit,
  onDelete,
  readOnly = false,
}) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition hover:shadow-card-lg">
      {detailTo ? (
        <Link
          to={detailTo}
          className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          aria-label={`View ${title}`}
        />
      ) : null}
      <div
        className={`relative z-10 flex flex-col ${detailTo ? 'pointer-events-none' : ''}`}
      >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt=""
            className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" aria-hidden />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent shadow-sm backdrop-blur-sm">
          For swap
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900">{title}</h3>
        <p className="mt-2 text-xs font-medium text-slate-600">
          <span className="text-accent">{condition}</span>
          <span className="text-slate-300"> · </span>
          <span>{location}</span>
        </p>
        {description ? (
          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{description}</p>
        ) : null}
        {!readOnly ? (
          <div
            className={`mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 ${detailTo ? 'pointer-events-auto' : ''}`}
          >
            <button
              type="button"
              onClick={onEdit}
              className="min-h-[40px] flex-1 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:flex-none"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="min-h-[40px] flex-1 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 sm:flex-none"
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>
      </div>
    </article>
  );
}
