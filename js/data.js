export const categories = ["Phones", "Tablets", "Watches", "Accessories"];

export let products = [];

export async function loadProducts() {
  const response = await fetch("db.json");
  const data = await response.json();
  products = data.products;
}

export function getProductById(id) {
  return products.find((product) => product.id === id);
}
