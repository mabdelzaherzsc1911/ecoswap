function AvatarSilhouetteLarge() {
  return (
    <svg className="h-14 w-14 text-slate-400" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
      <path d="M4 20a8 8 0 0116 0H4z" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    </svg>
  );
}

export default function ProfileCard({
  fullName = 'Maria',
  location = 'Maadi, Cairo',
  joinedDate = 'Jan 2024',
  bio = 'I swap household items and accessories. Prefer like-new items and local pick-up.',
  avatarSrc,
  /** When true (e.g. user profile page only), show Chat next to the name. */
  showChatButton = false,
  onChat,
}) {
  return (
    <section
      className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card"
      aria-labelledby="profile-heading"
    >
      <div className="h-1 bg-gradient-to-r from-accent via-emerald-500 to-teal-500" aria-hidden />
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-8">
          <div className="mx-auto flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 shadow-inner ring-4 ring-slate-50 sm:mx-0">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={fullName}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <AvatarSilhouetteLarge />
            )}
          </div>
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div
              className={
                showChatButton
                  ? 'flex flex-nowrap items-center justify-between gap-3'
                  : 'block'
              }
            >
              <h2 id="profile-heading" className="min-w-0 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {fullName}
              </h2>
              {showChatButton ? (
                <button
                  type="button"
                  onClick={onChat}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-accent/40 bg-white px-3.5 py-2 text-sm font-semibold text-accent shadow-sm ring-1 ring-accent/10 transition hover:border-accent hover:bg-accent/5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 active:scale-[0.98] sm:px-4"
                >
                  <ChatIcon />
                  Chat
                </button>
              ) : null}
            </div>
            <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-slate-500 sm:justify-start">
              <span>{location}</span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden>
                ·
              </span>
              <span className="text-slate-400">Joined {joinedDate}</span>
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600">{bio}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
