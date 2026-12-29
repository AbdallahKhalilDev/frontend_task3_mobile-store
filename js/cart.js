import { getProductById } from "./data.js";

const CART_KEY = "khalilstore-cart";
const COUPON_KEY = "khalilstore-coupon";
const COUPON = { code: "KHALIL10", percent: 10 };
export const FREE_SHIPPING_FROM = 100;
const SHIPPING_PRICE = 9.99;

// The cart is saved as a list of { id, qty }
export function getCart() {
  const cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
  return cart.filter((item) => getProductById(item.id));
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  if (cart.length === 0) removeCoupon();
  updateCartBadge();
}

export function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find((item) => item.id === id);

  if (item) {
    item.qty += qty;
  } else {
    cart.push({ id, qty });
  }
  saveCart(cart);
}

export function changeQty(id, amount) {
  const cart = getCart();
  const item = cart.find((item) => item.id === id);

  item.qty += amount;
  saveCart(cart.filter((item) => item.qty > 0));
}

export function removeFromCart(id) {
  saveCart(getCart().filter((item) => item.id !== id));
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

export function updateCartBadge() {
  const badge = document.querySelector("#cartBadge");
  const count = getCartCount();
  badge.textContent = count;
  badge.hidden = count === 0;
}

// Coupon

export function getCoupon() {
  return localStorage.getItem(COUPON_KEY) === COUPON.code ? COUPON : null;
}

export function applyCoupon(code) {
  if (code.trim().toUpperCase() !== COUPON.code) return false;

  localStorage.setItem(COUPON_KEY, COUPON.code);
  return true;
}

export function removeCoupon() {
  localStorage.removeItem(COUPON_KEY);
}

export function getCartTotals() {
  const subtotal = getCart().reduce((sum, item) => sum + getProductById(item.id).price * item.qty, 0);
  const percent = getCoupon() ? getCoupon().percent : 0;
  const discount = Math.round(subtotal * percent) / 100;
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_PRICE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
