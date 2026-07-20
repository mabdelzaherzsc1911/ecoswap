import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getEcoswapUserIdFromStoredToken, getStoredAuthToken, isLoggedIn } from "../services/ecoswapAuthApi";
import { fetchMyItems } from "../services/ecoswapItemsApi";

export default function ConfirmRequest() {
  const navigate = useNavigate();
  const location = useLocation();
  const { swapProduct } = location.state || {};

  const [userProducts, setUserProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isLoggedIn()) {
        if (!cancelled) {
          setError("Please sign in to request a swap.");
          setLoading(false);
        }
        return;
      }
      if (!getEcoswapUserIdFromStoredToken()) {
        if (!cancelled) {
          setError("Sign out and sign in again, then try again.");
          setLoading(false);
        }
        return;
      }
      try {
        const rows = await fetchMyItems();
        if (!cancelled) {
          setUserProducts(
            rows.map((p) => ({
              id: p.id,
              name: p.name || p.title,
              images: p.images,
              image: p.image,
            }))
          );
        }
      } catch (e) {
        if (!cancelled) {
          setError(e?.message || "Could not load your items.");
          setUserProducts([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleConfirm = async () => {
    if (!selectedProduct) {
      alert("Please select a product!");
      return;
    }

    setSubmitting(true);

    try {
      const userId = getEcoswapUserIdFromStoredToken();

      const response = await fetch(
        "http://localhost/ecoswap-api/api/create_swap.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: Number(userId),
            wanted_product_id: Number(swapProduct.id),
            offered_product_id: Number(selectedProduct.id),
          }),
        }
      );

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        alert(text);
        return;
      }

      if (!data.success) {
        throw new Error(data.message || "Swap request failed.");
      }

      alert("Swap request created successfully!");

      navigate("/swap-history");

    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!swapProduct) {
    return (
      <p className="text-center mt-20 text-red-500">
        No swap product provided! Please select a product first.
      </p>
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-20 p-6 bg-white rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-4">Confirm Swap Request</h2>

      <div className="flex gap-4 mb-6 items-center">
        <img
          src={swapProduct?.images?.[0] || swapProduct?.image || ""}
          alt={swapProduct?.name || "Product"}
          className="w-32 h-32 object-cover rounded-lg"
        />
        <div>
          <h3 className="font-semibold text-xl">{swapProduct?.name || "Unknown"}</h3>
          <p className="text-gray-600">
            Owner: {swapProduct?.owner?.name || swapProduct?.ownerName || "Unknown"}
          </p>
        </div>
      </div>

      <h3 className="font-semibold mb-2">Select one of your products to swap:</h3>

      {loading && <p className="text-gray-500 mb-4">Loading your items…</p>}
      {error && (
        <p className="text-red-600 mb-4" role="alert">
          {error}{" "}
          {!getStoredAuthToken() ? (
            <button type="button" className="underline" onClick={() => navigate("/login")}>
              Sign in
            </button>
          ) : null}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 mb-6">
        {!loading && userProducts.length === 0 && !error && (
          <p className="col-span-2 text-gray-500">
            You have no items on the server.{" "}
            <button type="button" className="text-teal-700 underline" onClick={() => navigate("/add-item")}>
              Add an item
            </button>{" "}
            first.
          </p>
        )}
        {userProducts.map((p) => (
          <div
            key={p.id}
            role="button"
            tabIndex={0}
            className={`p-3 border rounded-lg cursor-pointer ${
              selectedProduct?.id === p.id ? "border-green-600" : "border-gray-300"
            }`}
            onClick={() => setSelectedProduct(p)}
            onKeyDown={(e) => e.key === "Enter" && setSelectedProduct(p)}
          >
            <img
              src={p?.images?.[0] || p?.image || ""}
              alt={p.name || "Product"}
              className="w-full h-32 object-cover rounded-lg mb-2"
            />
            <h4 className="font-semibold">{p.name || "Unknown"}</h4>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={submitting || loading || !!error}
          style={{ backgroundColor: "#4f8f7a", color: "#fff" }}
          className="flex-1 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
        >
          {submitting ? "Submitting…" : "Confirm Swap"}
        </button>
        <button
          type="button"
          onClick={() => navigate(`/product/${swapProduct?.id || ""}`)}
          className="flex-1 bg-gray-300 py-2 rounded-lg hover:bg-gray-400 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
