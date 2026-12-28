export const categories = ["Phones", "Tablets", "Watches", "Accessories"];

export let products = [];

export async function loadProducts() {
  const response = await fetch("db.json");
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);

  const data = await response.json();
  products = data.products;
}

export function getProductById(id) {
  return products.find((product) => product.id === id);
}
