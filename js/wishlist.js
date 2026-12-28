import { getProductById } from "./data.js";

const WISHLIST_KEY = "khalilstore-wishlist";

// The wishlist is saved as a list of product ids
export function getWishlist() {
  const ids = JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
  return ids.filter((id) => getProductById(id));
}

function saveWishlist(ids) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  updateWishlistBadge();
}

export function isInWishlist(id) {
  return getWishlist().includes(id);
}

export function toggleWishlist(id) {
  const ids = getWishlist();

  if (ids.includes(id)) {
    saveWishlist(ids.filter((savedId) => savedId !== id));
  } else {
    saveWishlist([...ids, id]);
  }
}

export function updateWishlistBadge() {
  const badge = document.querySelector("#wishlistBadge");
  const count = getWishlist().length;
  badge.textContent = count;
  badge.hidden = count === 0;
}
