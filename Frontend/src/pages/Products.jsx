// src/pages/Products.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { FaBookmark } from "react-icons/fa";
import {
  fetchCategories,
  findCategoryByName,
} from "../services/ecoswapCategoriesApi";
import {
  fetchAvailableItems,
  fetchMyItems,
  isItemAvailableForSwap,
  resolveItemImageUrl,
  searchAvailableItems,
} from "../services/ecoswapItemsApi";
import { fetchCurrentUser, getEcoswapUserIdFromStoredToken, getStoredAuthToken } from "../services/ecoswapAuthApi";
import { fetchSwapHistory } from "../services/ecoswapSwapApi";
// import { bootstrapOwnerDirectoryFromApi } from "../services/api";
// import { fetchProducts } from "../services/productsApi";
import "../Products.css";

// ── Jewelry / Watches split (frontend-only) ──
// الباك إند فيه كاتيجوري واحدة مدمجة "Jewelry & Watches"، فبنقسمها في الفرونت:
//   - المنتج اللي اسمه فيه كلمة "watch" → Watches
//   - غير كده → Jewelry
function isCombinedJewelryWatch(name) {
  const s = String(name || "").toLowerCase();
  return s.includes("jewel") && s.includes("watch");
}
function looksLikeWatch(p) {
  const hay = `${p?.name || ""} ${p?.title || ""}`.toLowerCase();
  return hay.includes("watch");
}

function mapProductCard(p, categoryLabel = "") {
  const images = Array.isArray(p.images)
    ? p.images.map((u) => resolveItemImageUrl(u))
    : [];
  const image = p.image ? resolveItemImageUrl(p.image) : images[0];
  return {
    id: p.id,
    name: p.name || p.title,
    description: p.description || "",
    category: p.categoryName || p.category || categoryLabel,
    condition: p.condition || "—",
    isAvailable: p.isAvailable ?? p.IsAvailable ?? true,
    images: images.length ? images : image ? [image] : [],
    image,
    ownerName: p.ownerName,
    owner: p.owner,
  };
}

export default function Products() {
  const { category } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const searchTerm = (searchParams.get("search") || "").trim();
  const preloadedSearch =
    location.state?.searchQuery === searchTerm ? location.state?.searchResults : null;

  const [savedProducts, setSavedProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [meDisplayName, setMeDisplayName] = useState("");
  const [apiCategoryRows, setApiCategoryRows] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");
  const [requestedNames, setRequestedNames] = useState(() => new Set());
  const [myItemIds, setMyItemIds] = useState(() => new Set());

  const filterChips = useMemo(() => {
    const names = apiCategoryRows.map((r) => r.name).filter(Boolean);
    if (!names.length) return ["All"];
    const chips = ["All"];
    names.forEach((n) => {
      if (isCombinedJewelryWatch(n)) {
        // بدل الكاتيجوري المدمجة → شريحتين منفصلتين
        chips.push("Jewelry", "Watches");
      } else {
        chips.push(n);
      }
    });
    return chips;
  }, [apiCategoryRows]);

  const savedIdSet = new Set(savedProducts.map(String));

  useEffect(() => {
    setCategoriesLoading(true);
    fetchCategories()
      .then((rows) => setApiCategoryRows(Array.isArray(rows) ? rows : []))
      .catch(() => setApiCategoryRows([]))
      .finally(() => setCategoriesLoading(false));
  }, []);

  useEffect(() => {
    if (category) {
      setActiveFilter(decodeURIComponent(category));
    } else {
      setActiveFilter("All");
    }
  }, [category]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("savedItems")) || [];
    setSavedProducts(saved);
  }, []);

 
  // Build the set of item names the current user already requested a swap for
  useEffect(() => {
    if (!getStoredAuthToken()) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const history = await fetchSwapHistory();
        if (cancelled) return;
        const names = new Set(
          history
            .filter((r) => {
              const s = String(r.status || "").toLowerCase();
              return s !== "canceled" && s !== "cancelled" && s !== "rejected";
            })
            .map((r) => String(r.targetLabel || "").trim().toLowerCase())
            .filter(Boolean)
        );
        setRequestedNames(names);
      } catch {
        /* ignore — leave buttons enabled */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load the current user's own item ids so we can block requesting your own listing
  useEffect(() => {
    if (!getStoredAuthToken()) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const mine = await fetchMyItems();
        if (cancelled) return;
        setMyItemIds(new Set((mine || []).map((it) => String(it.id))));
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const u = await fetchCurrentUser();
        if (!cancelled && u) {
          const dn = u.displayName ?? u.DisplayName ?? "";
          setMeDisplayName(typeof dn === "string" ? dn : "");
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

 useEffect(() => {
  let cancelled = false;

  async function loadProducts() {
    setProductsLoading(true);
    setProductsError("");

    try {
      if (searchTerm) {
        const result = await searchAvailableItems(searchTerm);
        if (!cancelled) {
          setProducts(result.products.map(mapProductCard));
        }
      } else {
        const categoryName =
          category ? decodeURIComponent(category) : activeFilter;

   const rows = await fetchAvailableItems();

let filtered = rows;

if (categoryName !== "All") {
  filtered = rows.filter(
    (item) =>
      item.category?.toLowerCase() === categoryName.toLowerCase()
  );
}

if (!cancelled) {
  setProducts(filtered.map(mapProductCard));
}
      }
    } catch (err) {
      if (!cancelled) {
        setProducts([]);
        setProductsError(err.message);
      }
    } finally {
      if (!cancelled) {
        setProductsLoading(false);
      }
    }
  }

  loadProducts();

  return () => {
    cancelled = true;
  };
}, [category, activeFilter, searchTerm]);
  const isRequestedItem = (p) =>
    requestedNames.has(String(p?.name || "").trim().toLowerCase());

  const isOwnListing = (p) => {
    if (p?.id && myItemIds.has(String(p.id))) return true;
    const myId = String(getEcoswapUserIdFromStoredToken() ?? "").trim();
    const ownerId = String(p.owner?.id ?? p.ownerUserId ?? "").trim();
    if (myId && ownerId && myId === ownerId) return true;
    const ownerName = (p.ownerName ?? p.owner?.name ?? "").trim().toLowerCase();
    const me = meDisplayName.trim().toLowerCase();
    return Boolean(me && ownerName && ownerName === me);
  };

  const toggleSave = (id) => {
    const sid = String(id);
    let saved = JSON.parse(localStorage.getItem("savedItems")) || [];
    saved = saved.map(String);
    if (saved.includes(sid)) {
      saved = saved.filter((x) => x !== sid);
    } else {
      saved.push(sid);
    }
    localStorage.setItem("savedItems", JSON.stringify(saved));
    setSavedProducts(saved);
    // notify Wishlist page
    window.dispatchEvent(new Event("wishlist-updated"));
  };

  const handleRequestSwap = (product) => {
    if (isOwnListing(product)) return;
    if (!getStoredAuthToken()) {
      window.alert("Please sign in to request a swap.");
      navigate("/login");
      return;
    }
    if (!window.confirm(`Request a swap for "${product.name}"?`)) {
      return;
    }
    navigate("/confirm-request", {
      state: {
        swapProduct: product,
      },
    });
  };

  const handleMoreDetails = (product) => {
    navigate(`/product/${product.id}`);
  };

  return (
    <div className="container" style={{ fontFamily: "Arial, sans-serif" }}>
      <div className="categories">
        {filterChips.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`cat-btn ${
              (category ? decodeURIComponent(category) : activeFilter) === cat ? "active" : ""
            }`}
            onClick={() => {
              setActiveFilter(cat);
              const q = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";
              if (cat === "All") navigate(`/products${q}`);
              else navigate(`/products/${encodeURIComponent(cat)}${q}`);
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {searchTerm && (
        <p style={{ textAlign: "center", padding: "12px 20px 0", color: "#467c6d", fontSize: 14 }}>
          Search results for &ldquo;<strong>{searchTerm}</strong>&rdquo;
        </p>
      )}

      {productsLoading && (
        <p style={{ textAlign: "center", padding: "40px 20px", color: "#666" }}>Loading products…</p>
      )}

      {productsError && !productsLoading && (
        <p style={{ textAlign: "center", padding: "20px", color: "#b91c1c" }} role="alert">
          {productsError}
        </p>
      )}

      <div className="products-grid">
        {!productsLoading && !productsError && products.length === 0 && (
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "60px 20px",
              color: "#aaa",
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <p style={{ fontSize: 18, fontWeight: "bold", color: "#555", marginBottom: 8 }}>
              {searchTerm
                ? `No products found for "${searchTerm}"`
                : `No ${category ? decodeURIComponent(category) : activeFilter} products on the server yet`}
            </p>
            <p style={{ fontSize: 14, color: "#888" }}>
              {searchTerm
                ? "Try a different keyword or browse all categories."
                : "Listings appear here after members add items through the API."}
            </p>
          </div>
        )}

        {products.map((product) => (
          <div
            key={product.id}
            className="product-card"
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "";
              e.currentTarget.style.boxShadow = "";
            }}
            style={{ transition: "transform 0.2s, box-shadow 0.2s" }}
          >
            <div
              onClick={() => toggleSave(product.id)}
              title={savedIdSet.has(String(product.id)) ? "Saved!" : "Save item"}
              style={{
                position: "absolute",
                top: 25,
                left: 22,
                width: 30,
                height: 33,
                cursor: "pointer",
                color: savedIdSet.has(String(product.id)) ? "#4C8174" : "#aaa",
                fontSize: 22,
                transition: "color 0.2s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FaBookmark />
            </div>

            <img
              src={product.images?.[0] || product.image || "https://via.placeholder.com/300x200?text=No+Image"}
              alt={product.name}
              className="product-img"
            />

            <h3 className="product-name">{product.name}</h3>
            <p className="product-status">{product.condition || "Like new"}</p>
            <p className="product-description">{product.description || "No description available."}</p>
            <span className="product-category">{product.category || "Uncategorized"}</span>

            <button className="btn-more" onClick={() => handleMoreDetails(product)}>
              More Details
            </button>

            {product.isAvailable !== false && (
              <button
                className="btn-request"
                disabled={isOwnListing(product) || isRequestedItem(product)}
                onClick={() => handleRequestSwap(product)}
                style={
                  isOwnListing(product) || isRequestedItem(product)
                    ? { opacity: 0.55, cursor: "not-allowed" }
                    : undefined
                }
              >
                {isOwnListing(product)
                  ? "Your listing"
                  : isRequestedItem(product)
                  ? "Requested"
                  : "Request Swap"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
