import { useEffect, useRef, useState } from 'react';
import { useProfileAvatar } from '../hooks/useProfileAvatar';

function AvatarPlaceholder() {
  return (
    <svg className="h-20 w-20 text-slate-400" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
      <path d="M4 20a8 8 0 0116 0H4z" />
    </svg>
  );
}

/**
 * Profile picture editor — large circular avatar with an "Edit" button
 * that opens an "Upload a photo…" menu. Uses the same upload mechanism
 * (useProfileAvatar) as the rest of the app.
 */
export default function ProfilePictureEditor() {
  const { avatarSrc, uploadAvatar } = useProfileAvatar();
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  // close the menu when clicking outside
  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // close the full-size preview with the Escape key
  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [previewOpen]);

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      await uploadAvatar(file);
    } catch (err) {
      window.alert(err?.message || 'Could not save profile photo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div ref={menuRef} className="flex flex-col gap-3">
      <p className="text-sm font-bold text-slate-900">Profile picture</p>

      <div className="relative w-fit">
        {/* Big circular avatar — click to view full size */}
        <button
          type="button"
          onClick={() => {
            if (avatarSrc) setPreviewOpen(true);
          }}
          className={`flex h-44 w-44 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-md ring-1 ring-slate-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2e7d5b] ${
            avatarSrc ? 'cursor-zoom-in hover:opacity-95' : 'cursor-default'
          }`}
          aria-label="View profile photo full size"
          title={avatarSrc ? 'Click to view full size' : undefined}
        >
          {avatarSrc ? (
            <img src={avatarSrc} alt="Profile photo" className="h-full w-full object-cover" />
          ) : (
            <AvatarPlaceholder />
          )}
        </button>

        {/* Edit button */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          disabled={uploading}
          className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          {/* pencil icon */}
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
          </svg>
          {uploading ? 'Uploading…' : 'Edit'}
        </button>

        {/* Dropdown menu */}
        {menuOpen && !uploading && (
          <div
            role="menu"
            className="absolute left-2 top-full z-20 mt-2 min-w-[180px] overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                inputRef.current?.click();
              }}
              className="block w-full px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Upload a photo…
            </button>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={onPick}
      />

      {/* Full-size preview (lightbox) */}
      {previewOpen && avatarSrc && (
        <div
          onClick={() => setPreviewOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setPreviewOpen(false)}
            className="absolute right-5 top-4 text-4xl font-light leading-none text-white/90 transition hover:text-white"
            aria-label="Close"
          >
            &times;
          </button>
          <img
            src={avatarSrc}
            alt="Profile photo"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
