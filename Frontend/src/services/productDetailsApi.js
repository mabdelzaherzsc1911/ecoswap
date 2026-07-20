const API = "http://localhost/ecoswap-api/api/product-details.php";
function normalizeProduct(payload) {
  return {
    id: payload.id,
    title: payload.title,
    name: payload.title,
    description: payload.description,
    category: payload.category,

    condition: payload.condition,
    tradeType: payload.swap_performance,
    location: payload.location,

    image: payload.image,
    images: payload.images || [],
    gallery: payload.gallery || [],

    ownerName: payload.ownerName,
    ownerUserId: payload.ownerUserId,
    ownerImage: payload.ownerImage,

    isAvailable: true,
  };
}
export async function getProduct(id) {

    const res = await fetch(`${API}?id=${id}`);

    if (!res.ok) {
        throw new Error("Failed to load product");
    }

    const data = await res.json();

    if (!data.success) {
        throw new Error(data.message);
    }

   return {
    success: true,
    item: normalizeProduct(data.product)
};
}