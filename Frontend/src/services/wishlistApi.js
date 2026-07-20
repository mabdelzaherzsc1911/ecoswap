const API = "http://localhost/ecoswap-api/api/wishlist.php";

export async function getProductsByIds(ids = []) {
  if (!ids.length) return [];

  const url = `${API}?ids=${ids.join(",")}`;

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("Failed to load wishlist.");
  }

  const data = await res.json();

  return data.products || [];
}