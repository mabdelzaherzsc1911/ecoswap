import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  fetchCurrentUser,
  getEcoswapUserIdFromStoredToken,
  isLoggedIn,
} from "../services/ecoswapAuthApi";
import { uploadMyProfilePhoto } from '../services/ecoswapProfileApi';
import { PROFILE_AVATAR_UPDATED } from '../utils/profileAvatarStorage';

export function useProfileAvatar() {
  const location = useLocation();
  const [avatarSrc, setAvatarSrc] = useState('');
  const [userId, setUserId] = useState(null);

  const refresh = useCallback(async () => {
    if (!isLoggedIn()) {
      setAvatarSrc("");
      setUserId(null);
      return;
    }

    const id = getEcoswapUserIdFromStoredToken();
    setUserId(id);

    const apiUser = await fetchCurrentUser();

    if (apiUser?.image) {
      const src = apiUser.image.startsWith("http")
        ? apiUser.image
        : `http://localhost/ecoswap-api/uploads/profile/${apiUser.image}`;

      setAvatarSrc(src);
    } else {
      setAvatarSrc("");
    }
  }, []);

  useEffect(() => {
    refresh();

    const onUpdate = () => refresh();

    window.addEventListener(PROFILE_AVATAR_UPDATED, onUpdate);
    window.addEventListener("storage", onUpdate);

    return () => {
      window.removeEventListener(PROFILE_AVATAR_UPDATED, onUpdate);
      window.removeEventListener("storage", onUpdate);
    };
  }, [refresh, location.pathname]);

  const uploadAvatar = useCallback(async (file) => {
    const src = await uploadMyProfilePhoto(file);
    setAvatarSrc(src);
    return src;
  }, []);

  return { avatarSrc, userId, uploadAvatar, refresh };
}