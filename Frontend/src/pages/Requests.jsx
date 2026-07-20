import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isLoggedIn } from "../services/ecoswapAuthApi";
import {
  acceptSwapRequest,
  declineSwapRequest,
  fetchIncomingSwapRequests,
} from "../services/ecoswapSwapApi";
import { cacheUserDisplayName } from "../utils/itemOwnerCache";

import { resolveItemImageUrl } from "../services/ecoswapItemsApi";

const FALLBACK_ITEM_IMG =
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=160&h=160&fit=crop";

function SwapItemImage({ src, alt, className }) {
  const resolved = resolveItemImageUrl(src) || FALLBACK_ITEM_IMG;
  const [imgSrc, setImgSrc] = useState(resolved);

  useEffect(() => {
    setImgSrc(resolveItemImageUrl(src) || FALLBACK_ITEM_IMG);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (imgSrc !== FALLBACK_ITEM_IMG) setImgSrc(FALLBACK_ITEM_IMG);
      }}
    />
  );
}

export default function Requests() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isLoggedIn()) {
        if (!cancelled) {
          setError("Please sign in to view incoming swap requests.");
          setLoading(false);
        }
        return;
      }
      try {
        const rows = await fetchIncomingSwapRequests();
        if (cancelled) return;
        rows.forEach((r) => {
          const id = r.requesterId ?? r.swapProduct?.owner?.id;
          const name =
            r.requesterName ?? r.swapProduct?.ownerName ?? r.swapProduct?.owner?.name;
          if (id && name) cacheUserDisplayName(id, name);
        });
        setRequests(rows);
        setError("");
      } catch (e) {
        if (cancelled) return;
        setRequests([]);
        setError(e?.message || "Could not load swap requests.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleViewProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  const handleAccept = async (swapId) => {
    try {
      await acceptSwapRequest(swapId);
      setRequests((prev) => prev.filter((r) => String(r.id) !== String(swapId)));
    } catch (e) {
      window.alert(e?.message || "Could not accept.");
    }
  };

 const handleDecline = async (swapId) => {
  if (!window.confirm("Decline this swap request?")) return;

  try {
    await declineSwapRequest(swapId);

    setRequests((prev) =>
      prev.filter((r) => String(r.id) !== String(swapId))
    );
  } catch (e) {
    window.alert(e?.message || "Could not decline.");
  }
};

  const isPending = (status) => (status || "").toLowerCase() === "pending";

  return (
    <div className="bg-gray-100 min-h-screen p-10">
      <h1 className="text-center text-2xl font-semibold mb-10">Swap Requests</h1>

      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow p-6">
        {loading && <p className="text-center py-10 text-gray-500">Loading requests…</p>}
        {error && (
          <p className="text-center py-6 text-red-600" role="alert">
            {error}{" "}
            {!isLoggedIn() ? (
              <button type="button" className="underline" onClick={() => navigate("/login")}>
                Sign in
              </button>
            ) : null}
          </p>
        )}

        {!loading && !error && requests.length === 0 && (
          <p className="text-center py-10 text-gray-500">You have no incoming swap requests.</p>
        )}

        {requests.map((req) => {
          const swapProductImage =
            req.swapProduct?.images?.[0] || req.swapProduct?.image || "";
          const swapProductName = req.swapProduct?.name || "Unknown Product";

          const offeredProductImage =
            req.selectedProduct?.images?.[0] ||
            req.selectedProduct?.image ||
            "";
          const offeredProductName = req.selectedProduct?.name || "Unknown Product";

          const statusLower = (req.status || "").toLowerCase();
          return (
            <div
              key={req.id}
              className="bg-white p-4 rounded-xl shadow flex flex-wrap justify-between items-center gap-4 mb-4"
            >
              <div className="flex items-center gap-4">
                <SwapItemImage
                  src={swapProductImage}
                  alt={swapProductName}
                  className="w-20 h-20 object-contain rounded-lg bg-slate-100 p-1"
                />
                <div>
                  <h3 className="font-semibold">{swapProductName}</h3>
                  <p className="text-gray-500">
                    From:{" "}
                    <span className="font-semibold">
                      {req.swapProduct?.ownerName || req.swapProduct?.owner?.name || "Unknown"}
                    </span>
                  </p>
                  <p className="text-gray-500">
                    Status:{" "}
                    <span
                      className={`font-semibold ${
                        statusLower === "pending"
                          ? "text-yellow-600"
                          : statusLower === "confirmed" || statusLower === "accepted"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {req.status}
                    </span>
                  </p>
                  {req.note && <p className="text-gray-400">Note: {req.note}</p>}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <SwapItemImage
                  src={offeredProductImage}
                  alt={offeredProductName}
                  className="w-20 h-20 object-contain rounded-lg bg-slate-100 p-1"
                />
                <div>
                  <h3 className="font-semibold">{offeredProductName}</h3>
                  <p className="text-gray-500">Their offer</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {req.apiIncoming && req.requesterId && (
                  <button
                    type="button"
                    onClick={() => navigate(`/user-profile/${encodeURIComponent(req.requesterId)}`)}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:opacity-90 transition"
                  >
                    View requester
                  </button>
                )}
                {!req.apiIncoming && req.selectedProduct?.id != null && (
                  <button
                    type="button"
                    onClick={() => handleViewProduct(req.selectedProduct?.id)}
                    className="bg-[#4f8f7a] text-white px-4 py-2 rounded-lg hover:opacity-90 transition"
                  >
                    View Product
                  </button>
                )}
                {req.apiIncoming && isPending(req.status) && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAccept(req.id)}
                      className="bg-green-700 text-white px-4 py-2 rounded-lg hover:opacity-90 transition"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecline(req.id)}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:opacity-90 transition"
                    >
                      Decline
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

