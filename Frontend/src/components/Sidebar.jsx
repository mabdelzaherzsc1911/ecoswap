const defaultItems = [
  { id: 'profile', label: 'Profile', href: '/my-profile' },
  { id: 'requests', label: 'Requests', href: '/requests' },
  { id: 'add-items', label: 'Add Items', href: '/add-item' },
  { id: 'activity', label: 'Activity', href: '/swap-history' },
  { id: 'saved', label: 'Saved Items', href: '/wishlist' },
];

function AvatarSilhouette({ className = 'h-6 w-6' }) {
  return (
    <svg
      className={`text-slate-400 ${className}`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
      <path d="M4 20a8 8 0 0116 0H4z" />
    </svg>
  );
}

export default function Sidebar({
  userName = 'Maria-john.',
  avatarSrc,
  activeId = 'profile',
  items = defaultItems,
  subtitle = 'Dashboard',
  navAriaLabel = 'Dashboard',
  onNavigate,
}) {
  return (
    <aside className="hidden md:block w-64 lg:w-72 shrink-0">
      <div className="sticky top-24">

        {/* CARD */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card overflow-hidden">

          {/* HEADER */}
          <div className="px-5 py-5 border-b border-slate-100 bg-gradient-to-br from-slate-50 to-white">

            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Signed in as
            </p>

            <div className="mt-4 flex items-center gap-3">

              {/* AVATAR */}
              <div className="h-12 w-12 flex items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-2 ring-white shadow-sm">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <AvatarSilhouette className="h-6 w-6" />
                )}
              </div>

              {/* TEXT */}
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {userName}
                </p>
                <p className="text-xs text-slate-500">{subtitle}</p>
              </div>
            </div>
          </div>

          {/* MENU */}
          <nav
            className="flex flex-col gap-1 p-3"
            aria-label={navAriaLabel}
            style={{
              height: 'auto',
              position: 'static',
              top: 'auto',
              boxShadow: 'none',
              backgroundColor: 'transparent',
              justifyContent: 'flex-start',
              alignItems: 'stretch',
            }}
          >
            <p className="px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Menu
            </p>

            <div className="flex flex-col gap-1">
              {items.map(({ id, label, href }) => {
                const active = id === activeId;

                return (
                  <a
                    key={id}
                    href={href}
                    onClick={(e) => {
                      onNavigate?.(id, e);
                    }}
                    className={`rounded-xl px-3 py-2.5 text-sm font-medium transition flex items-center gap-2
                      ${
                        active
                          ? 'bg-accent text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                  >
                    {label}
                  </a>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </aside>
  );
}