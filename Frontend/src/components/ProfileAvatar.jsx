import { useProfileAvatar } from '../hooks/useProfileAvatar';

function AvatarPlaceholder({ className = '' }) {
  return (
    <svg className={`text-slate-400 ${className}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
      <path d="M4 20a8 8 0 0116 0H4z" />
    </svg>
  );
}

const SIZE_CLASS = {
  xs: 'h-9 w-9',
  sm: 'h-11 w-11',
  md: 'h-20 w-20',
  lg: 'h-28 w-28',
};

const ICON_CLASS = {
  xs: 'h-5 w-5',
  sm: 'h-6 w-6',
  md: 'h-10 w-10',
  lg: 'h-14 w-14',
};

/**
 * Circular profile photo — uses the user's uploaded image across the app.
 */
export default function ProfileAvatar({
  size = 'xs',
  className = '',
  shellClassName = '',
  alt = 'Profile photo',
  rounded = 'full',
  /** Optional override (e.g. other user's photo). */
  src,
  showPlaceholder = true,
}) {
  const { avatarSrc } = useProfileAvatar();
  const resolved = src ?? avatarSrc;
  const roundClass = rounded === 'xl' ? 'rounded-xl' : 'rounded-full';

  return (
    <div
      className={`${SIZE_CLASS[size] ?? SIZE_CLASS.xs} shrink-0 overflow-hidden ${roundClass} bg-slate-100 flex items-center justify-center ${shellClassName} ${className}`}
    >
      {resolved ? (
        <img src={resolved} alt={alt} className="h-full w-full object-cover" />
      ) : showPlaceholder ? (
        <AvatarPlaceholder className={ICON_CLASS[size] ?? ICON_CLASS.xs} />
      ) : null}
    </div>
  );
}
