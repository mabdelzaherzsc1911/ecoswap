import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProductsByIds } from "../services/wishlistApi";

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const ids = JSON.parse(localStorage.getItem("savedItems")) || [];
    try {
      const rows = await getProductsByIds(ids);
      setWishlist(rows);
    } catch {
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    const onStorage = (e) => {
      if (e.key === "savedItems" || e.key === null || e.type === "storage") refresh();
    };
    const onWishlistUpdated = () => refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("wishlist-updated", onWishlistUpdated);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("wishlist-updated", onWishlistUpdated);
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-gray-100 min-h-screen p-10">
        <h1 className="text-center text-2xl font-semibold mb-10">My Wishlist</h1>
        <p className="text-center text-gray-600">Loading saved items…</p>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="bg-gray-100 min-h-screen p-10">
        <h1 className="text-center text-2xl font-semibold mb-10">My Wishlist</h1>
        <p className="text-center text-gray-600">
          No saved items yet. Open a product and tap the bookmark to save it here.
        </p>
        <p className="text-center mt-4">
          <Link to="/products" className="text-teal-700 font-medium hover:underline">
            Browse products
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen p-10">
      <h1 className="text-center text-2xl font-semibold mb-10">My Wishlist</h1>
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow">
        <div className="grid grid-cols-5 px-6 py-4 border-b font-medium text-gray-600">
          <div></div>
          <div>Product Name</div>
          <div>Date</div>
          <div>Stock Status</div>
          <div></div>
        </div>
        {wishlist.map((item) => (
          <div key={String(item.id)} className="grid grid-cols-5 items-center px-6 py-6 border-b">
            <div className="flex justify-center">
              <img
                src={item.images?.[0] || item.image}
                alt={item.name || item.title}
                className="w-16 h-16 object-cover rounded-lg"
              />
            </div>
            <div>
              <Link to={`/product/${item.id}`} className="font-medium text-teal-800 hover:underline">
                {item.name || item.title}
              </Link>
            </div>
            <div>{item.createdAt?.slice?.(0, 10) || "—"}</div>
            <div className="text-green-600">
              {item.isAvailable === false ? "Unavailable" : "Available"}
            </div>
            <div>
              <Link
                to={`/product/${item.id}`}
                className="inline-block bg-teal-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-teal-700"
              >
                View
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
