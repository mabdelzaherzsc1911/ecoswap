const API = "http://localhost/ecoswap-api/api/products.php";

export async function fetchProducts(category = "") {
  let url = API;

  if (category && category !== "All") {
    url += `?category=${encodeURIComponent(category)}`;
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    const text = await response.text();

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}\n${text}`);
    }

    let data;

    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("PHP did not return valid JSON.\n\n" + text);
    }

    if (!data.success) {
      throw new Error(data.message || "Failed to load products");
    }

    return data.products || [];
  } catch (err) {
    console.error(err);
    throw err;
  }
}