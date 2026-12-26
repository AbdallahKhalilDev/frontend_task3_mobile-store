const CART_KEY = "khalilstore-cart";
const FREE_SHIPPING_FROM = 100;
const SHIPPING_PRICE = 9.99;

// The cart is saved as a list of { id, qty }
function getCart() {
  const cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
  return cart.filter((item) => getProductById(item.id));
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find((item) => item.id === id);

  if (item) {
    item.qty += qty;
  } else {
    cart.push({ id, qty });
  }
  saveCart(cart);
}

function changeQty(id, amount) {
  const cart = getCart();
  const item = cart.find((item) => item.id === id);

  item.qty += amount;
  saveCart(cart.filter((item) => item.qty > 0));
}

function removeFromCart(id) {
  saveCart(getCart().filter((item) => item.id !== id));
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotals() {
  const subtotal = getCart().reduce((sum, item) => sum + getProductById(item.id).price * item.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_PRICE;
  return { subtotal, shipping, total: subtotal + shipping };
}
