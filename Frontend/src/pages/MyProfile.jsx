import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getUserById, getUserStats } from "../services/api";
import ProfilePictureEditor from "../components/ProfilePictureEditor";
import { fetchSuccessfulSwapsCount } from "../services/ecoswapSwapApi";
import {
  fetchCurrentUser,
  getEcoswapUserIdFromStoredToken,
  getStoredAuthToken,
  getStoredAuthUser,
  logoutWithApi,
  updateProfile,
} from "../services/ecoswapAuthApi";
import { deleteItem, fetchMyItems, isLikelyUuid } from "../services/ecoswapItemsApi";
import ProfileAvatarUpload from "../components/ProfileAvatarUpload";

const NAV_ITEMS = [
  { label: "Profile",     to: "/my-profile" },
  { label: "Requests",   to: "/requests" },
  { label: "Add Items",  to: "/add-item" },
  { label: "History",   to: "/swap-history" },
  { label: "Saved Items",to: "/wishlist" },
];

// ── Local-storage helpers for editable profile details (per user) ──
function profileDetailsKey() {
  const uid = getEcoswapUserIdFromStoredToken();
  return uid ? `ecoswap_profile_details:${uid}` : "ecoswap_profile_details";
}
function loadProfileDetails() {
  try {
    const raw = localStorage.getItem(profileDetailsKey());
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function saveProfileDetailsToStorage(details) {
  try {
    localStorage.setItem(profileDetailsKey(), JSON.stringify(details));
  } catch {
    /* ignore */
  }
}

function IconListed() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}
function IconSwap() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4 4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}
function IconStar() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
    </svg>
  );
}
function IconMsg() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}

const STAT_ICONS = [IconListed, IconSwap, IconStar, IconMsg];

export default function MyProfile() {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser]   = useState(null);
  const [stats, setStats] = useState([]);
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(true);

  const [sidebarUser, setSidebarUser] = useState({ name: "…", subtitle: "Dashboard" });

  const [listingNotice, setListingNotice] = useState("");

  // Editable profile details (saved to localStorage)
  const detailsRef = useRef(null);
  const completeHandled = useRef(false);
const [details, setDetails] = useState({
  displayName: "",
  email: "",
  phone: "",
   location: "",
  aboutMe: ""
});
  const [editingDetails, setEditingDetails] = useState(false);
  const [detailsSaved, setDetailsSaved] = useState(false);

  const loadItems = useCallback(async (justAdded) => {
    setItemsLoading(true);
    if (!getStoredAuthToken()) {
      setItems([]);
      setItemsLoading(false);
      return;
    }
const api = await fetchCurrentUser();



    if (!getEcoswapUserIdFromStoredToken()) {
      setItems(justAdded ? [justAdded] : []);
      setItemsLoading(false);
      return;
    }
    try {
      const rows = await fetchMyItems();
      const merged = [...rows];
      if (justAdded && !merged.some((i) => String(i.id) === String(justAdded.id))) {
        merged.unshift(justAdded);
      }
      setItems(merged);
    } catch {
      setItems(justAdded ? [justAdded] : []);
    } finally {
      setItemsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const justAdded = location.state?.addedItem ?? null;
    const notice = location.state?.listingWarning ?? "";

    if (notice) {
      setListingNotice(notice);
      navigate(location.pathname, { replace: true, state: justAdded ? { addedItem: justAdded } : {} });
    }

    (async () => {
      const [u, s] = await Promise.all([
        getUserById("me"),
        getUserStats(),
      ]);
      if (cancelled) return;
      setUser(u);
      setStats(s);
      const api = await fetchCurrentUser();
      
      if (!cancelled && api) {
        const dn = api.displayName ?? api.DisplayName ?? u?.fullName ??api.DisplayName ;
        const em = api.email ?? api.Email ?? "";
        setSidebarUser({
          name: dn,
          subtitle: em ? em : "Dashboard",
        });
      }
      if (!cancelled) await loadItems(justAdded);
    })();
    return () => {
      cancelled = true;
    };
  }, [location.key, location.state?.addedItem, loadItems]);

  // Load saved profile details (prefill email from the account when none saved).
useEffect(() => {
  const load = async () => {
    const apiUser = await fetchCurrentUser();

    const stored = loadProfileDetails();

    setDetails({
      displayName:
        stored?.displayName ??
        apiUser?.displayName ??
        "",

      email:
        stored?.email ??
        apiUser?.email ??
        "",

      phone:
        stored?.phone ??
        apiUser?.phone ??
        "",

      location:
        stored?.location ??
        apiUser?.location ??
        "",

      aboutMe:
        stored?.aboutMe ??
        apiUser?.bio ??
        ""
    });

    setSidebarUser({
      name: apiUser?.displayName ?? "",
      subtitle: apiUser?.email ?? ""
    });

    setUser({
      fullName: apiUser?.displayName,
      email: apiUser?.email,
      location: apiUser?.location,
      bio: apiUser?.bio,
      image: apiUser?.image
    });
  };

  load();
}, []);

  // After login/register we land here with state.completeProfile → open editor + scroll down.
  useEffect(() => {
    if (location.state?.completeProfile && !completeHandled.current) {
      completeHandled.current = true;
      setEditingDetails(true);
      setTimeout(() => {
        detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 250);
    }
  }, [location.state]);

const handleSaveDetails = async () => {
  try {

  await updateProfile({
    name: details.displayName,
    email: details.email,
    phone: details.phone,
    location: details.location,
    bio: details.aboutMe,
});

saveProfileDetailsToStorage(details);

setSidebarUser({
    name: details.displayName,
    subtitle: details.email,
});

setUser(old => ({
    ...old,
    fullName: details.displayName,
    location: details.location,
}));

const apiUser = await fetchCurrentUser();

setUser({
  fullName: apiUser.displayName,
  email: apiUser.email,
  location: apiUser.location,
  bio: apiUser.bio,
  image: apiUser.image,
});

setSidebarUser({
  name: apiUser.displayName,
  subtitle: apiUser.email,
});
    setEditingDetails(false);
    setDetailsSaved(true);

    setTimeout(() => {
      setDetailsSaved(false);
    }, 2500);

    alert("Profile updated successfully.");

  } catch (err) {
    alert(err.message);
  }
};
  const handleCancelDetails = () => {
    const stored = loadProfileDetails();
    const accountEmail = user?.email || getStoredAuthUser()?.email || "";
    setDetails({
      email: stored?.email ?? accountEmail ?? "",
      phone: stored?.phone ?? "",
      aboutMe: stored?.aboutMe ?? "",
    });
  }

  const handleSignOut = async () => {
    if (!window.confirm("Are you sure you want to sign out?")) return;
    await logoutWithApi();
    navigate("/");
  };
const handleDelete = async (id) => {
  if (!window.confirm("Delete this item?")) return;

  try {
    const result = await deleteItem(id);

    if (!result.success) {
      alert(result.message || "Delete failed");
      return;
    }

    await loadItems();
  } catch (e) {
    alert(e.message || "Delete failed");
  }
};

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#2e7d5b] focus:ring-2 focus:ring-[#2e7d5b]/20";

  return (
    <div className="flex min-h-screen gap-5 bg-[#f4f6f8] p-5">

      {/* ── Sidebar ── */}
      <aside className="flex w-56 shrink-0 flex-col gap-1 rounded-2xl bg-white p-5 shadow-sm">
        {/* signed-in header */}
        <div className="mb-4 border-b border-slate-100 pb-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Signed in as</p>
          <div className="mt-2 flex items-center gap-2">
            <ProfileAvatarUpload size="xs" shellClassName="border border-slate-200" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{sidebarUser.name}</p>
              <p className="truncate text-xs text-slate-400">{sidebarUser.subtitle}</p>
            </div>
          </div>
        </div>

        <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Menu</p>
        {NAV_ITEMS.map(({ label, to }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#2e7d5b] text-white shadow-sm"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {label}
            </Link>
          );
        })}
         
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 rounded-lg border border-slate-200 px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Sign out
        </button>
      </aside>

      {/* ── Main ── */}
      <main className="flex min-w-0 flex-1 flex-col gap-4">

        {listingNotice ? (
          <div
            className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900"
            role="status"
          >
            {listingNotice}
            <button
              type="button"
              className="ml-3 font-semibold underline"
              onClick={() => setListingNotice("")}
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {/* Profile card */}
        <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-slate-200/70 bg-white px-6 py-5 shadow-sm">
       <ProfilePictureEditor />
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-900">{user?.fullName ?? sidebarUser.name}</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {user?.location ?? "Maadi, Cairo"}
              <span className="mx-1.5 text-slate-300">·</span>
              Joined {user?.joinedDate ?? "Jan 2024"}
            </p>
            <p className="mt-2 text-sm text-slate-600">{details.aboutMe || (user?.bio ?? "I swap household items and accessories. Prefer like-new items and local pick-up.")}</p>
            <p className="mt-2 text-xs text-slate-500">Tap your photo to upload one from your device — it appears in your profile and chat.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm xl:grid-cols-4 xl:divide-x">
          {stats.map(({ label, value }, i) => {
            const Icon = STAT_ICONS[i % STAT_ICONS.length];
            return (
              <div key={label} className="flex flex-col items-center gap-2 py-6 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2e7d5b]/10 text-[#2e7d5b]">
                  <Icon />
                </div>
                <p className="text-3xl font-bold tabular-nums text-slate-900">{value}</p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
              </div>
            );
          })}
        </div>

        {/* Items For Swap */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Items For Swap</h3>
            {items.length > 0 && (
              <span className="text-sm text-slate-500">{items.length} active listing{items.length !== 1 ? "s" : ""}</span>
            )}
          </div>

          {itemsLoading ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
              Loading your items…
            </p>
          ) : items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
              No products added yet.{" "}
              <Link to="/add-item" className="font-semibold text-[#2e7d5b] hover:underline">Add one now →</Link>
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((item) => {
                const imgSrc = item.images?.[0] ?? item.image ?? item.imageSrc ?? item.Images ?? item.Image;
                console.log("Image URL:", imgSrc);
                const name   = item.name ?? item.title ;
                const cond   = item.condition ??"";
                const loc    = item.location ?? item.city ?? item.address ?? "";
                const desc   = item.desc ?? item.description ?? item.shortDescription ?? "";
                return (
                  <div key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                      {imgSrc && <img src={imgSrc} alt={name} className="h-full w-full object-cover" />}
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2e7d5b] shadow-sm">
                        For Swap
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h4 className="font-semibold text-slate-900">{name}</h4>
                      <p className="mt-0.5 text-xs text-slate-500">{cond}{cond && loc ? "  " : ""}{loc}</p>
                      <p className="mt-2 flex-1 text-sm text-slate-600 line-clamp-2">{desc}</p>
                      <div className="mt-4 flex gap-2">
                        <Link
                          to={`/add-item/${item.id}`}
                          className="rounded-lg bg-[#2e7d5b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#245e47]"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Profile Details */}
        <div ref={detailsRef} id="profile-details" className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-6 py-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Profile Details</h3>
              <p className="text-xs text-slate-500">Contact and bio visible to trusted swappers.</p>
            </div>
            <div className="flex items-center gap-2">
              {detailsSaved ? (
                <span className="text-xs font-semibold text-[#2e7d5b]">Saved ✓</span>
              ) : null}
              {!editingDetails ? (
                <button
                  type="button"
                  onClick={() => setEditingDetails(true)}
                  className="rounded-lg bg-[#2e7d5b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#245e47]"
                >
                  Edit
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleCancelDetails}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDetails}
                    className="rounded-lg bg-[#2e7d5b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#245e47]"
                  >
                    Save
                  </button>
                </>
              )}
            </div>
          </div>

          {editingDetails ? (
            <div className="grid gap-6 p-6 sm:grid-cols-2">
              <div className="space-y-4">
                <div>
                 <div className="space-y-4">

  {/* Name */}
  <div>
    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
      Name
    </label>

    <input
      type="text"
      value={details.displayName}
      onChange={(e) =>
        setDetails((d) => ({
          ...d,
          displayName: e.target.value,
        }))
      }
      className={inputClass}
    />
  </div>

  {/* Email */}
  <div>
    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
      Email
    </label>

    <input
      type="email"
      value={details.email}
      onChange={(e) =>
        setDetails((d) => ({
          ...d,
          email: e.target.value,
        }))
      }
      className={inputClass}
    />
  </div>

  {/* Phone */}
  <div>
    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
      Phone
    </label>

    <input
      type="tel"
      value={details.phone}
      onChange={(e) =>
        setDetails((d) => ({
          ...d,
          phone: e.target.value,
        }))
      }
      className={inputClass}
    />
  </div>

  {/* Location */}
  <div>
    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
      Location
    </label>

    <input
      type="text"
      value={details.location}
      onChange={(e) =>
        setDetails((d) => ({
          ...d,
          location: e.target.value,
        }))
      }
      placeholder="Cairo, Egypt"
      className={inputClass}
    />
  </div>

</div>
{/* </div> */}
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Email</label>
                  <input
                    type="email"
                    value={details.email}
                    onChange={(e) => setDetails((d) => ({ ...d, email: e.target.value }))}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Phone</label>
                  <input
                    type="tel"
                    value={details.phone}
                    onChange={(e) => setDetails((d) => ({ ...d, phone: e.target.value }))}
                    placeholder="+20 1XX XXX XXXX"
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">About Me</label>
                <textarea
                  rows={5}
                  value={details.aboutMe}
                  onChange={(e) => setDetails((d) => ({ ...d, aboutMe: e.target.value }))}
                  placeholder="Tell other swappers a bit about yourself…"
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-6 p-6 sm:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Email</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">{details.email || user?.email || "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Phone</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">{details.phone || "—"}</p>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">About Me</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {details.aboutMe || "Add a short bio so other swappers know a bit about you."}
                </p>
              </div>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
