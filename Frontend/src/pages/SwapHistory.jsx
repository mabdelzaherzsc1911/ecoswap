import React, { useEffect, useState } from "react";
import { getSwapHistoryPhp, cancelSwapPhp } from "../services/api";
import { isLoggedIn } from "../services/ecoswapAuthApi";

const TABS = ["All", "Delivered", "Pending", "Canceled"];

// Base URL of the PHP backend (no trailing /api, so it reaches the uploads folder)
const BACKEND_BASE = "http://localhost/ecoswap-api";



function resolveImageUrl(path) {
  if (!path) return "https://via.placeholder.com/125";

  if (/^https?:\/\//i.test(path)) return path;

  return `${BACKEND_BASE}/${path}`;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function displayStatus(status) {
  const s = (status || "").toLowerCase();
  if (s === "accepted" || s === "completed") return "Delivered";
  return capitalize(status || "");
}

function statusMatchesTab(status, tab) {
  const s = (status || "").toLowerCase();
  const t = tab.toLowerCase();
  if (t === "all") return true;
  if (t === "delivered") return s === "delivered" || s === "accepted" || s === "completed";
  if (t === "pending") return s === "pending";
  if (t === "canceled") return s === "canceled" || s === "cancelled";
  return s === t;
}

export default function SwapHistory() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchVisible, setSearchVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isLoggedIn()) {
        if (!cancelled) {
          setError("Please sign in to view swap history.");
          setLoading(false);
        }
        return;
      }
      try {
        const rows = await getSwapHistoryPhp();
        if (cancelled) return;
        setRequests(rows || []);
        setError("");
      } catch (e) {
        if (cancelled) return;
        setRequests([]);
        setError(e?.message || "Could not load swap history.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSearchVisible(false);
        setSearchQuery("");
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this swap?")) {
      return;
    }

    try {
      await cancelSwapPhp(id);

      setRequests((prev) =>
        prev.map((r) =>
          String(r.id) === String(id) ? { ...r, status: "Canceled" } : r
        )
      );
    } catch (e) {
      alert(e.message);
    }
  };

  const filteredRequests = requests.filter((req) => {
    const matchTab = statusMatchesTab(req.status, activeTab);
    const name = (req.selectedProduct?.name || "").toLowerCase();
    const target = (req.targetLabel || "").toLowerCase();
    const by = (req.selectedProduct?.owner?.name || "").toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchSearch = q === "" || name.includes(q) || target.includes(q) || by.includes(q);
    return matchTab && matchSearch;
  });

  const isEmpty = filteredRequests.length === 0;

  const statusStyle = (status) => {
    switch ((status || "").toLowerCase()) {
      case "delivered":
      case "accepted":
      case "completed":
        return { color: "#379534", fontWeight: "bold", fontSize: 18 };
      case "canceled":
      case "cancelled":
        return { color: "#DB0404E0", fontWeight: "bold", fontSize: 18 };
      case "pending":
        return { color: "#b45309", fontWeight: "bold", fontSize: 18 };
      default:
        return { color: "#555", fontWeight: "bold", fontSize: 18 };
    }
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif", paddingTop: "40px" }}>
      <div style={{ width: "65%", margin: "0 auto", padding: "0 15px" }}>
        <div style={{ textAlign: "right", marginBottom: "20px" }}>
          <button
            onClick={() => setSearchVisible((v) => !v)}
            style={{
              padding: "8px 16px",
              cursor: "pointer",
              borderRadius: "20px",
              border: "1px solid #ccc",
            }}
          >
            {searchVisible ? "Close Search" : "Search Swaps"}
          </button>
        </div>

        {searchVisible && (
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
            <input
              autoFocus
              type="text"
              placeholder="Search swaps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value.toLowerCase())}
              style={{
                width: "100%",
                padding: "10px 18px",
                border: "1.5px solid #000",
                borderRadius: 25,
                fontSize: 15,
                fontFamily: "Arial, sans-serif",
                outline: "none",
                background: "#fff",
              }}
            />
          </div>
        )}

        <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 30, color: "#000" }}>
          Swap History
        </h1>
        {loading && <p style={{ color: "#666", marginBottom: 16 }}>Loading swap history…</p>}
        {error && (
          <p style={{ color: "#b91c1c", marginBottom: 16 }} role="alert">
            {error}
          </p>
        )}

        <div
          style={{
            display: "flex",
            gap: 75,
            marginBottom: 30,
            borderBottom: "1px solid #f0f0f0",
            paddingBottom: 10,
          }}
        >
          {TABS.map((tab) => (
            <span
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                fontSize: 18,
                cursor: "pointer",
                color: activeTab === tab ? "#2e7d52" : "#888",
                fontWeight: activeTab === tab ? "bold" : "normal",
                position: "relative",
                paddingBottom: 8,
                borderBottom: activeTab === tab ? "3px solid #2e7d52" : "3px solid transparent",
                transition: "color 0.2s",
              }}
            >
              {tab}
            </span>
          ))}
        </div>

        <div
          style={{
            border: "1.5px solid #000",
            borderRadius: 35,
            padding: "25px 40px",
          }}
        >
          {isEmpty && (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#aaa" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
              <p style={{ fontSize: 18, fontWeight: "bold", color: "#555", marginBottom: 8 }}>
                {activeTab === "All" ? "No items found" : `No ${activeTab} items found`}
              </p>
            </div>
          )}

          {filteredRequests.map((req, idx) => (
            <div
              key={req.id}
              style={{
                display: "flex",
                alignItems: "center",
                borderBottom: idx === filteredRequests.length - 1 ? "none" : "1px solid #000",
                padding: "40px 0",
              }}
            >
              <img
                src={resolveImageUrl(
                  req.selectedProduct?.images?.[0] || req.selectedProduct?.image
                )}
                alt={req.selectedProduct?.name || "Product"}
                style={{ width: 125, height: 125, objectFit: "contain", marginRight: 25 }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://via.placeholder.com/125";
                }}
              />

              <div style={{ flex: 2 }}>
                <h3 style={{ marginBottom: 5, fontSize: 22 }}>
                  {req.selectedProduct?.name || "Unknown Product"}
                </h3>
                {req.targetLabel ? (
                  <p style={{ color: "#9ca3af", fontSize: 13, marginBottom: 4 }}>
                    In exchange for: {req.targetLabel}
                  </p>
                ) : null}
                {req.selectedProduct?.owner?.name ? (
                  <p style={{ color: "#7A7A7A", fontSize: 14 }}>
                    By: {req.selectedProduct.owner.name}
                  </p>
                ) : null}
              </div>

              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: 19, marginBottom: 8, color: "#000" }}>
                  Status
                </label>
                <span style={statusStyle(req.status)}>{displayStatus(req.status)}</span>
              </div>

              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: 19, marginBottom: 8, color: "#000" }}>
                  Request Date
                </label>
                <span style={{ color: "#727272", fontSize: 18, marginLeft: 40 }}>
                  {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "—"}
                </span>
              </div>

              {(req.status || "").toLowerCase() === "pending" && (
                <button
                  onClick={() => handleCancel(req.id)}
                  style={{
                    background: "#4C8174",
                    color: "#fff",
                    border: "none",
                    borderRadius: 20,
                    padding: "8px 20px",
                    cursor: "pointer",
                    fontWeight: "bold",
                    fontSize: 14,
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}