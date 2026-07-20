import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ProfileCard from '../components/ProfileCard';
import ProductCard from '../components/ProductCard';
import FAB from '../components/FAB';
import { getUserById, getUserProducts, bootstrapOwnerDirectoryFromApi } from '../services/api';
import { fetchCurrentUser, getEcoswapUserIdFromStoredToken, getStoredAuthToken } from '../services/ecoswapAuthApi';
import { isLikelyUuid } from '../services/ecoswapItemsApi';
import { cacheItemsForUser, cacheUserDisplayName, lookupUserDisplayName } from '../utils/itemOwnerCache';
import { PROFILE_AVATAR_UPDATED } from '../utils/profileAvatarStorage';
import { resolveUserProfilePhoto } from '../services/ecoswapProfileApi';
import { useProfileAvatar } from '../hooks/useProfileAvatar';

const userProfileMenuItems = [
  { id: 'profile', label: 'Profile', href: '#profile' },
  { id: 'items', label: 'Items', href: '#items' },
  { id: 'message', label: 'Message', href: '#messages' },
  { id: 'request-swap', label: 'Request swap', href: '#request-swap' },
];

export default function UserProfilePage({ avatarSrc }) {
  const { userId } = useParams();
  const profileId = userId ?? 'me';
  const { avatarSrc: myAvatarSrc } = useProfileAvatar();

  const navigate = useNavigate();
  const [sidebarActive, setSidebarActive] = useState('profile');
  const [userProfile, setUserProfile] = useState(null);
  const [listingItems, setListingItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [avatarTick, setAvatarTick] = useState(0);

  useEffect(() => {
    const onAvatarUpdate = () => setAvatarTick((n) => n + 1);
    window.addEventListener(PROFILE_AVATAR_UPDATED, onAvatarUpdate);
    return () => window.removeEventListener(PROFILE_AVATAR_UPDATED, onAvatarUpdate);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadUserProfile() {
      setLoading(true);
      try {
        await bootstrapOwnerDirectoryFromApi();
      } catch {
        /* non-fatal */
      }
      const [user, products] = await Promise.all([getUserById(profileId), getUserProducts(profileId)]);
      if (!isMounted) return;
      setUserProfile(user);
      setListingItems(products);
      if (profileId && profileId !== 'me' && isLikelyUuid(profileId)) {
        cacheItemsForUser(profileId, products);
        const dn =
          user?.fullName ||
          user?.userName ||
          lookupUserDisplayName(profileId) ||
          products.find((p) => p.ownerName)?.ownerName ||
          products[0]?.ownerName;
        if (dn) cacheUserDisplayName(profileId, dn);
      }
      setLoading(false);
    }

    loadUserProfile();
    return () => {
      isMounted = false;
    };
  }, [profileId, avatarTick]);

  const goChat = async () => {
    if (!getStoredAuthToken()) {
      navigate('/login');
      return;
    }
    try {
      await fetchCurrentUser();
    } catch {
      /* continue */
    }
navigate(
  `/user-chat/${profileId}?ownerName=${encodeURIComponent(resolvedUserName)}`
);  };

  const handleDeleteItem = (productId) => {
    setListingItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleSectionNav = (id) => {
    if (id === 'message') {
      goChat();
      return;
    }
    setSidebarActive(id);
  };

  const mergedBio = userProfile?.bio ?? 'I swap household items and accessories. Prefer like-new items and local pick-up.';
  const myId = getEcoswapUserIdFromStoredToken();
  const isMyProfile = profileId === 'me' || (myId && String(profileId) === String(myId));
  const profilePhoto = isMyProfile
    ? myAvatarSrc || userProfile?.avatarSrc || ''
    : resolveUserProfilePhoto(profileId) || userProfile?.avatarSrc || '';
  const resolvedUserName =
    userProfile?.fullName ||
    userProfile?.userName ||
    lookupUserDisplayName(profileId) ||
    listingItems.find((p) => p.ownerName)?.ownerName ||
    listingItems[0]?.ownerName ||
    'Member';

  if (loading) {
    return (
      <div className="min-h-screen bg-surface pb-28">
        <div className="mx-auto max-w-[1440px] px-4 py-10 text-center text-slate-500">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pb-28">
      <div className="mx-auto flex max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:gap-8 lg:px-8">
        <Sidebar
          userName={resolvedUserName}
          avatarSrc={profilePhoto}
          subtitle="User profile"
          navAriaLabel="User profile menu"
          items={userProfileMenuItems}
          activeId={sidebarActive}
          onNavigate={(id, e) => {
            e?.preventDefault();
            handleSectionNav(id);
          }}
        />

        <main className="min-w-0 flex-1 space-y-8">
          <nav
            className="flex gap-2 overflow-x-auto border-b border-slate-200/90 pb-3 md:hidden"
            aria-label="Profile sections"
          >
            {userProfileMenuItems.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSectionNav(id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  sidebarActive === id
                    ? 'bg-accent text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {sidebarActive === 'profile' && (
            <div className="space-y-8">
              <ProfileCard
                fullName={resolvedUserName}
                location={userProfile?.location}
                joinedDate={userProfile?.joinedDate}
                bio={mergedBio}
                avatarSrc={profilePhoto}
                showChatButton={!isMyProfile}
                onChat={goChat}
              />
              <section id="items" aria-labelledby="user-profile-items-heading" className="space-y-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h2
                    id="user-profile-items-heading"
                    className="text-lg font-semibold tracking-tight text-slate-900"
                  >
                    Items For Swap
                  </h2>
                  <p className="text-sm text-slate-500">
                    {listingItems.length} active listing{listingItems.length === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {listingItems.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center text-slate-500 sm:col-span-2">
                      No items available for this user.
                    </div>
                  ) : (
                    listingItems.map((item) => (
                      <ProductCard
                        key={item.id}
                        detailTo={`/product/${item.id}`}
                        imageSrc={item.imageSrc}
                        title={item.title || item.name}
                        condition={item.condition}
                        location={item.location}
                        description={item.description}
                        readOnly={!isMyProfile}
                        onEdit={isMyProfile ? () => {} : undefined}
                        onDelete={isMyProfile ? () => handleDeleteItem(item.id) : undefined}
                      />
                    ))
                  )}
                </div>
              </section>
            </div>
          )}

          {sidebarActive === 'items' && (
            <section aria-labelledby="user-items-heading" className="space-y-4">
              <h2 id="user-items-heading" className="text-lg font-semibold tracking-tight text-slate-900">
                My items
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {listingItems.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center text-slate-500 sm:col-span-2">
                    No items to display.
                  </div>
                ) : (
                  listingItems.map((item) => (
                    <ProductCard
                      key={item.id}
                      detailTo={`/product/${item.id}`}
                      imageSrc={item.imageSrc}
                      title={item.title || item.name}
                      condition={item.condition}
                      location={item.location}
                      description={item.description}
                      readOnly={!isMyProfile}
                      onEdit={isMyProfile ? () => {} : undefined}
                      onDelete={isMyProfile ? () => handleDeleteItem(item.id) : undefined}
                    />
                  ))
                )}
              </div>
            </section>
          )}

          {sidebarActive === 'request-swap' && (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
              <h2 className="text-lg font-semibold text-slate-900">Request a swap</h2>
              <p className="mt-1 text-sm text-slate-600">
                Tell another member what you&apos;d like to trade — they&apos;ll get a notification.
              </p>
              <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <label htmlFor="swap-item" className="block text-sm font-medium text-slate-700">
                    Item you&apos;re interested in
                  </label>
                  <input
                    id="swap-item"
                    type="text"
                    placeholder="e.g. Vintage camera"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none ring-accent/30 transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                </div>
                <div>
                  <label htmlFor="swap-note" className="block text-sm font-medium text-slate-700">
                    Message
                  </label>
                  <textarea
                    id="swap-note"
                    rows={4}
                    placeholder="Propose what you can offer in return..."
                    className="mt-1 w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none ring-accent/30 transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  Send request
                </button>
              </form>
            </section>
          )}
        </main>
      </div>

      <FAB onClick={() => {}} />
    </div>
  );
}
