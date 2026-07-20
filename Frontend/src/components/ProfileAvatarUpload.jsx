import { useRef, useState } from 'react';
import { useProfileAvatar } from '../hooks/useProfileAvatar';
import ProfileAvatar from './ProfileAvatar';

/**
 * Editable profile photo — click to pick an image from the device.
 */
export default function ProfileAvatarUpload({
  size = 'md',
  rounded = 'full',
  shellClassName = '',
  label = 'Change profile photo',
}) {
  const inputRef = useRef(null);
  const { uploadAvatar } = useProfileAvatar();
  const [uploading, setUploading] = useState(false);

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
    <div className="relative inline-flex">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="group relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2e7d5b] focus-visible:ring-offset-2 disabled:opacity-60"
        aria-label={label}
        title={label}
      >
        <ProfileAvatar size={size} rounded={rounded} shellClassName={shellClassName} />
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 text-[10px] font-semibold text-white transition group-hover:bg-black/45">
          {uploading ? '…' : (
            <span className="opacity-0 transition group-hover:opacity-100">+ Photo</span>
          )}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={onPick}
      />
    </div>
  );
}
