import React, { useEffect, useState } from "react";
import { FaSearch, FaRegBell } from "react-icons/fa";
import { FiPlus, FiBookmark, FiLogOut } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import logo from "../assets/icons/icon.png";
import ProfileAvatar from "./ProfileAvatar";
import { isLoggedIn, logoutWithApi } from "../services/ecoswapAuthApi";
import { getPendingNotificationCount } from "../services/api";
import { searchAvailableItems } from "../services/ecoswapItemsApi";
import { NOTIFICATIONS_UPDATED } from "../utils/notificationsStore";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === "/";
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [notifCount, setNotifCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(() => {
    return new URLSearchParams(location.search).get("search") || "";
  });
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, [location.pathname]);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      if (!isLoggedIn()) {
        if (!cancelled) setNotifCount(0);
        return;
      }
      try {
        const count = await getPendingNotificationCount();
        if (!cancelled) setNotifCount(count);
      } catch {
        if (!cancelled) setNotifCount(0);
      }
    };

    refresh();

    // Poll periodically so new incoming messages bump the badge without navigating.
    const intervalId = setInterval(refresh, 20000);

    // Refresh when the user comes back to the tab/window.
    const onFocus = () => refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };

    window.addEventListener(NOTIFICATIONS_UPDATED, refresh);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      window.removeEventListener(NOTIFICATIONS_UPDATED, refresh);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [location.pathname, loggedIn]);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("search") || "";
    setSearchQuery(q);
    if (q) setSearchOpen(true);
  }, [location.search]);

  const handleSearchSubmit = async (e) => {
    e?.preventDefault();
    const q = searchQuery.trim();
    setSearchError("");
    if (!q) {
      navigate("/products");
      setSearchOpen(false);
      return;
    }

    setSearching(true);
    try {
      const res = await searchAvailableItems(q, { pageIndex: 1, pageSize: 60 });
      navigate(`/products?search=${encodeURIComponent(q)}`, {
        state: { searchResults: res.products ?? [], searchCount: res.count ?? 0, searchQuery: q },
      });
      setSearchOpen(true);
    } catch (err) {
      setSearchError(err?.message || "Search failed. Try again.");
      navigate(`/products?search=${encodeURIComponent(q)}`);
    } finally {
      setSearching(false);
    }
  };

  const handleSignOut = async () => {
    if (!window.confirm("Are you sure you want to sign out?")) return;
    await logoutWithApi();
    setLoggedIn(false);
    navigate("/");
  };

  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/products", label: "Products" },
    { path: "/requests", label: "Requests" },
    { path: "/about", label: "About" },
    { path: "/contact-us", label: "Contact Us" },
  ];

  return (
    <motion.div
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1.4 }}
      className={`w-full flex items-center justify-between z-50 transition-all border-0 shadow-none outline-none ${
        isHomePage ? "absolute top-0 left-0 bg-transparent px-10 py-4" : "relative bg-white px-6 sm:px-12 py-4"
      }`}
    >
      <div className="flex items-center gap-16">
        <Link to="/" className="flex items-center no-underline">
          <img src={logo} alt="EcoSwap" className="h-12 w-auto object-contain" />
        </Link>

        <nav className="flex gap-14 text-gray-800 font-medium text-[17px]">
          {navLinks.map((link, index) => (
            <motion.div key={index} whileHover={{ y: -2 }} className="relative group">
              {link.label === "About" ? (
                <a href="/#about-section" className="hover:text-[#467c6d] transition-colors no-underline">
                  About
                </a>
              ) : (
                <Link to={link.path} className="hover:text-[#467c6d] transition-colors no-underline">
                  {link.label}
                </Link>
              )}
              <span className="absolute left-0 -bottom-1 h-[2px] w-full bg-[#467c6d] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"></span>
            </motion.div>
          ))}
          {!loggedIn && (
            <motion.div whileHover={{ y: -2 }} className="relative group">
            <Link to="/login" className="hover:text-[#467c6d] transition-colors no-underline">
            Login
            </Link>
            <span className="absolute left-0 -bottom-1 h-[2px] w-full bg-[#467c6d] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"></span>
            </motion.div>
          )}
        </nav>
      </div>

      {loggedIn ? (
      <div className={`flex items-center gap-8 pr-2 md:pr-6 lg:pr-12 ${isHomePage ? "text-white/80" : "text-gray-700"}`}>
        <Link to="/add-item" className={isHomePage ? "hover:text-white" : "hover:text-[#467c6d]"}>
          <FiPlus size={24} />
        </Link>
        <Link to="/wishlist" className={isHomePage ? "hover:text-white" : "hover:text-[#467c6d]"}>
          <FiBookmark size={24} />
        </Link>
        <div className="relative flex flex-col items-end">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchError("");
                }}
                placeholder="Search products…"
                autoFocus
                disabled={searching}
                className="w-44 sm:w-56 md:w-72 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#467c6d] focus:ring-2 focus:ring-[#467c6d]/30 disabled:opacity-60"
                aria-label="Search products"
              />
              <button
                type="submit"
                disabled={searching}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#467c6d] text-white transition hover:bg-[#3a6a5c] disabled:opacity-60"
                aria-label="Search"
              >
                <FaSearch size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                  setSearchError("");
                  if (location.pathname.startsWith("/products") && location.search.includes("search=")) {
                    const params = new URLSearchParams(location.search);
                    params.delete("search");
                    const rest = params.toString();
                    navigate(`${location.pathname}${rest ? `?${rest}` : ""}`, { replace: true });
                  }
                }}
                className={`text-xs font-medium ${isHomePage ? "text-white/90 hover:text-white" : "text-slate-500 hover:text-slate-700"}`}
              >
                ✕
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearchOpen(true);
                setSearchError("");
              }}
              className={isHomePage ? "hover:text-white" : "hover:text-[#467c6d]"}
              aria-label="Open search"
            >
              <FaSearch size={20} />
            </button>
          )}
          {searchError && searchOpen ? (
            <p className="mt-1 max-w-xs text-right text-xs text-red-200 sm:text-red-600" role="alert">
              {searchError}
            </p>
          ) : null}
        </div>
        <Link to="/notifications" className={`relative ${isHomePage ? "hover:text-white" : "hover:text-[#467c6d]"}`}>
          <FaRegBell size={22} />
          {notifCount > 0 ? (
            <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {notifCount > 9 ? "9+" : notifCount}
            </span>
          ) : null}
        </Link>

        <Link to="/my-profile" className="hover:opacity-90 no-underline">
          <ProfileAvatar
            size="xs"
            alt="My profile"
            shellClassName={
              isHomePage ? "border border-white/40 bg-white/20" : "border border-gray-300 bg-gray-100"
            }
          />
        </Link>

        {loggedIn && (
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className={isHomePage ? "hover:text-white" : "hover:text-[#467c6d]"}
          >
            <FiLogOut size={22} />
          </button>
        )}
      </div>
      ) : null}
    </motion.div>
  );
}
