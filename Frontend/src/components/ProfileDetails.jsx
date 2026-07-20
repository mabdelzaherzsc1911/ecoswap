import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import { getProductById, getSuggestedProducts, resolveOwnerUserIdForProduct } from '../services/api';
import { navigateFromSuggestedClick } from '../utils/suggestNavigation';
import { getDismissedSuggestedIds } from '../utils/suggestedStorage';
import { isProductInWishlist, toggleWishlistProduct } from '../utils/wishlistStorage';
import { fetchCurrentUser, getStoredAuthToken } from '../services/ecoswapAuthApi';
import { isLikelyUuid } from '../services/ecoswapItemsApi';
import { cacheItemOwner, cacheUserDisplayName } from '../utils/itemOwnerCache';

function IconBookmark({ filled }) {
  return (
    <svg
      className="h-6 w-6 shrink-0"
      fill={filled ? 'currentColor' : 'none'}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"
      />
    </svg>
  );
}

function CarouselChevron({ dir }) {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      {dir === 'left' ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
      )}
    </svg>
  );
}

function IconChevronLeft() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
  );
}

function IconShield() {
  return (
    <svg className="h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
      />
    </svg>
  );
}

export default function ProductDetailPage({ avatarSrc }) {
  const { id: productId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [filteredSuggested, setFilteredSuggested] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeIndex, setActiveIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const [carouselStart, setCarouselStart] = useState(0);
  const visibleCount = 3;
  const title = product?.title ?? '';
  const description = product?.description ?? '';
  const category = product?.category ?? '';
  const condition = product?.condition ?? '';
  const tradeType = product?.tradeType ?? '';
  const isAvailable = product?.isAvailable !== false;
  const currentUserId = String(getEcoswapUserIdFromStoredToken() || "");

const isOwnProduct =
  currentUserId &&
  String(product?.ownerUserId || product?.ownerId || "") === currentUserId;
  const ownerName = product?.ownerName ?? product?.owner?.name ?? '';
  const gallery = product?.gallery ?? [];
  const suggested = product?.suggested ?? [];

  useEffect(() => {
    let isMounted = true;

    async function loadProductPage() {
      setLoading(true);
      try {
        const loadedProduct = await getProductById(productId);
        const stateOwnerId = location.state?.ownerUserId;
        const stateOwnerName = location.state?.ownerName;
        if (stateOwnerId && isLikelyUuid(String(stateOwnerId))) {
          cacheItemOwner(productId, stateOwnerId);
          if (stateOwnerName) cacheUserDisplayName(stateOwnerId, stateOwnerName);
          loadedProduct.ownerUserId = String(stateOwnerId);
        } else if (!loadedProduct.ownerUserId) {
          loadedProduct.ownerUserId = await resolveOwnerUserIdForProduct(
            productId,
            loadedProduct.ownerName
          );
        }
        const dismissed = getDismissedSuggestedIds();
        const suggestions = await getSuggestedProducts(
          productId,
          loadedProduct.suggested ?? [],
          dismissed
        );
        if (!isMounted) return;
        setProduct(loadedProduct);
        setFilteredSuggested(suggestions);
      } catch {
        if (!isMounted) return;
        setProduct(null);
        setFilteredSuggested([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProductPage();
    return () => {
      isMounted = false;
    };
  }, [productId, location.state]);

  const goPrev = useCallback(() => {
    setActiveIndex((i) => (i <= 0 ? gallery.length - 1 : i - 1));
  }, [gallery.length]);

  const goNext = useCallback(() => {
    setActiveIndex((i) => (i >= gallery.length - 1 ? 0 : i + 1));
  }, [gallery.length]);

  useEffect(() => {
    setActiveIndex(0);
    setCarouselStart(0);
    setSaved(isProductInWishlist(productId));
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [productId]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, [contenteditable]')) return;
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goPrev, goNext]);

  const mainSrc = gallery[activeIndex] ?? gallery[0];
  useEffect(() => {
    setCarouselStart(0);
  }, [productId, filteredSuggested.length]);

  const visibleSuggested = useMemo(
    () => filteredSuggested.slice(carouselStart, carouselStart + visibleCount),
    [filteredSuggested, carouselStart]
  );

  const canPrevCarousel = carouselStart > 0;
  const canNextCarousel = carouselStart + visibleCount < filteredSuggested.length;
  const suggestSlideCount =
    filteredSuggested.length > visibleCount
      ? filteredSuggested.length - visibleCount + 1
      : 1;

  const handleChatWithOwner = async () => {
    if (!getStoredAuthToken()) {
      navigate('/login');
      return;
    }
    try {
      await fetchCurrentUser();
      let ownerUserId =
        product?.ownerUserId ||
        location.state?.ownerUserId ||
        (await resolveOwnerUserIdForProduct(productId, product?.ownerName));

      if (!ownerUserId) {
        window.alert(
          product?.ownerName
            ? `Could not find ${product.ownerName}'s account for chat yet. Open their profile from Requests or try again after they contact you.`
            : 'Could not find the owner account for chat.'
        );
        return;
      }

      if (product?.ownerName) {
        cacheUserDisplayName(ownerUserId, product.ownerName);
      }
      cacheItemOwner(productId, ownerUserId);

      navigate(
        `/user-chat/${encodeURIComponent(ownerUserId)}?replyTo=${encodeURIComponent(productId)}&ownerName=${encodeURIComponent(product?.ownerName || '')}`
      );
    } catch (e) {
      window.alert(e?.message || 'Could not open chat.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface pb-20">
        <div className="mx-auto max-w-[1200px] px-5 py-8 text-center text-slate-500">Loading product...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-surface pb-20">
        <div className="mx-auto max-w-[1200px] px-5 py-8 text-center text-slate-500">Product not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pb-20">
      <main className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm" aria-label="Breadcrumb">
          <Link
            to={category ? `/products/${encodeURIComponent(category)}` : '/products'}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-slate-600 transition hover:bg-white hover:text-accent hover:shadow-sm"
          >
            <IconChevronLeft />
            Back to listings
          </Link>
          <span className="text-slate-300" aria-hidden>
            /
          </span>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200/80">
            {category}
          </span>
        </nav>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,120px)_minmax(0,1fr)_minmax(0,400px)] lg:items-start lg:gap-8">

          <div className="flex flex-col gap-4 w-full max-w-[110px]">
            {gallery.slice(0, 3).map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => setActiveIndex(i)}
                className={`relative aspect-square w-full min-w-0 overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 ${
                  i === activeIndex
                    ? 'border-accent opacity-100 ring-2 ring-accent/25'
                    : 'border-slate-200/60 opacity-90 hover:border-slate-300 hover:opacity-100'
                }`}
                aria-label={`Show image ${i + 1}`}
                aria-pressed={i === activeIndex}
              >
                <img src={src} alt="" className="h-full w-full object-contain p-1" />
              </button>
            ))}
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-slate-200/70">
            <div className="group relative flex aspect-square w-full items-center justify-center bg-slate-50">
              <img
                src={mainSrc}
                alt={title}
                className="max-h-full max-w-full object-contain p-4 transition duration-700 ease-out group-hover:scale-[1.02]"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/40 via-black/15 to-transparent"
                aria-hidden
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <p className="line-clamp-2 max-w-[70%] text-sm font-semibold text-white drop-shadow-md sm:text-base">
                  {title}
                </p>
                <span className="shrink-0 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold tabular-nums text-slate-700 shadow-sm backdrop-blur-sm">
                  {activeIndex + 1} / {gallery.length}
                </span>
              </div>
              {gallery.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/95 p-2.5 text-slate-700 shadow-md ring-1 ring-slate-200/80 transition hover:bg-white md:flex"
                    aria-label="Previous image"
                  >
                    <CarouselChevron dir="left" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/95 p-2.5 text-slate-700 shadow-md ring-1 ring-slate-200/80 transition hover:bg-white md:flex"
                    aria-label="Next image"
                  >
                    <CarouselChevron dir="right" />
                  </button>
                </>
              ) : null}
            </div>
            <p className="border-t border-slate-100 bg-slate-50/80 px-4 py-2.5 text-center text-xs text-slate-500">
              Use arrow keys ← → to browse photos
            </p>
          </div>

          <aside className="flex min-w-0 flex-col gap-6 py-1 sm:gap-7 lg:pl-1">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                {ownerName ? (
                  <p className="mb-1 text-xs font-medium text-slate-400">
                    Listed by <span className="text-slate-600">{ownerName}</span>
                  </p>
                ) : null}
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem] sm:leading-snug">
                  {title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSaved((prev) => {
                    const next = !prev;
                    toggleWishlistProduct(productId, next);
                    return next;
                  });
                }}
                className={`rounded-xl p-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                  saved
                    ? 'text-accent'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                }`}
                aria-label={saved ? 'Remove bookmark' : 'Save item'}
                aria-pressed={saved}
              >
                <IconBookmark filled={saved} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50/80 px-4 py-3">
              <IconShield />
              <span className="text-xs font-medium leading-snug text-slate-600">
                Swap with confidence — meet in a safe place and inspect items before exchanging.
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
                {category}
              </span>
              <span className="rounded-full bg-accent/10 px-3.5 py-1.5 text-xs font-semibold text-accent">
                {condition}
              </span>
              <span className="rounded-full border border-accent/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-accent">
                {tradeType}
              </span>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" aria-hidden />

            <p className="text-[15px] leading-[1.75] text-slate-600">{description}</p>

            <div className="mt-auto flex flex-col gap-3 pt-2">
              {!isAvailable ? (
                <div className="w-full rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800">
                  This item has already been swapped and is no longer available.
                </div>
              ) : null}
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => {
                  if (!isAvailable) return;
                  if (!getStoredAuthToken()) {
                    navigate('/login');
                    return;
                  }
                  navigate('/confirm-request', {
                    state: {
                      swapProduct: {
                        id: productId,
                        name: title,
                        images: gallery,
                        image: gallery[0],
                        owner: {},
                        ownerName: product?.ownerName || '',
                      },
                    },
                  });
                }}
                className={`w-full rounded-2xl py-3.5 text-[15px] font-semibold text-white shadow-md shadow-slate-900/10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                  isAvailable
                    ? 'bg-accent hover:bg-accent/90'
                    : 'cursor-not-allowed bg-slate-400 opacity-60'
                }`}
              >
                Request Swap
              </button>
              {isAvailable ? (
                <button
                  type="button"
                  onClick={handleChatWithOwner}
                  className="flex w-full items-center justify-center rounded-2xl border border-slate-200/90 bg-slate-100 py-3.5 text-[15px] font-semibold text-slate-800 transition hover:bg-slate-200/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                >
                  Chat with owner
                </button>
              ) : null}
            </div>
          </aside>
        </div>

        <section className="mt-16 w-full sm:mt-24" aria-labelledby="suggested-heading">
          <div className="relative pt-12 sm:pt-14">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">You may also like</p>
                <h2 id="suggested-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Suggested to swap
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                  Similar listings from the community — tap a card to view details or start a swap.
                </p>
              </div>
              {filteredSuggested.length > 0 ? (
                <p className="text-sm font-medium tabular-nums text-slate-500">
                  {carouselStart + 1}–{Math.min(carouselStart + visibleCount, filteredSuggested.length)} of{' '}
                  {filteredSuggested.length}
                </p>
              ) : null}
            </div>

            <div className="mt-10 rounded-3xl bg-white/80 p-4 shadow-card backdrop-blur-sm sm:p-6 lg:p-8">
              <div className="flex items-stretch gap-3 sm:gap-4">
                <button
                  type="button"
                  disabled={!canPrevCarousel}
                  onClick={() => canPrevCarousel && setCarouselStart((i) => i - 1)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center self-center rounded-2xl border border-slate-200/90 bg-slate-50/90 text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-30 sm:h-[52px] sm:w-[52px]"
                  aria-label="Previous suggestions"
                >
                  <CarouselChevron dir="left" />
                </button>

                <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
                  {visibleSuggested.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25} aria-hidden>
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                          />
                        </svg>
                      </div>
                      <p className="mt-4 text-sm font-medium text-slate-700">No suggestions right now</p>
                      <p className="mt-1 max-w-sm text-sm text-slate-500">Check back later for new items to swap.</p>
                    </div>
                  ) : (
                    visibleSuggested.map((item) => (
                      <article
                        key={item.id}
                        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition duration-300 hover:border-slate-200 hover:shadow-card-lg"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                          <img
                            src={item.imageSrc}
                            alt=""
                            className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                          />
                          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent shadow-sm backdrop-blur-sm">
                            Swap
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col p-4 sm:p-5">
                          <h3 className="line-clamp-2 min-h-[2.5rem] text-[15px] font-semibold leading-snug text-slate-900 sm:text-base">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-xs font-medium text-slate-500 sm:text-sm">{item.condition}</p>
                          <div className="mt-auto flex flex-col gap-2 pt-5">
                            <Link
                              to={`/product/${item.id}`}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateFromSuggestedClick(productId, suggested, item.id, navigate);
                              }}
                              className="flex w-full items-center justify-center rounded-xl bg-accent py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                            >
                              More details
                            </Link>
                            <button
                              type="button"
                              onClick={() => navigateFromSuggestedClick(productId, suggested, item.id, navigate)}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                            >
                              Request swap
                            </button>
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  disabled={!canNextCarousel}
                  onClick={() => canNextCarousel && setCarouselStart((i) => i + 1)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center self-center rounded-2xl border border-slate-200/90 bg-slate-50/90 text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-30 sm:h-[52px] sm:w-[52px]"
                  aria-label="Next suggestions"
                >
                  <CarouselChevron dir="right" />
                </button>
              </div>

              {filteredSuggested.length > visibleCount ? (
                <div className="mt-6 flex justify-center gap-1.5" role="tablist" aria-label="Suggestion slides">
                  {Array.from({ length: suggestSlideCount }, (_, i) => {
                    const active = carouselStart === i;
                    return (
                      <button
                        key={i}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Slide ${i + 1} of ${suggestSlideCount}`}
                        onClick={() => setCarouselStart(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          active ? 'w-6 bg-accent' : 'w-1.5 bg-slate-200 hover:bg-slate-300'
                        }`}
                      />
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}