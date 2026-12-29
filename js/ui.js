import { categories, getProductById } from "./data.js";
import { FREE_SHIPPING_FROM, addToCart, getCartTotals, updateCartBadge } from "./cart.js";
import { isInWishlist, toggleWishlist, updateWishlistBadge } from "./wishlist.js";
import { getCurrentUser, logout } from "./auth.js";

export const icons = {
  cart: '<svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
};

export const page = document.body.dataset.page;

export function formatPrice(amount) {
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

// Header & footer

function renderHeader() {
  const isShop = page === "products" || page === "product";
  const isAuth = page === "login" || page === "register";
  const isCart = page === "cart" || page === "checkout";
  const user = getCurrentUser();

  const accountLinks = user
    ? `<span class="nav__user" id="userName"></span>
        <button id="logoutBtn">Logout</button>`
    : `<a href="login.html" class="${isAuth ? "is-active" : ""}">Login</a>`;

  document.querySelector("#siteHeader").innerHTML = `
    <div class="container header__inner">
      <a href="index.html" class="logo">Khalil<span>Store</span></a>

      <nav class="nav" id="mainNav">
        <a href="index.html" class="${page === "home" ? "is-active" : ""}">Home</a>
        <a href="products.html" class="${isShop ? "is-active" : ""}">Shop</a>
        <a href="contact.html" class="${page === "contact" ? "is-active" : ""}">Contact</a>
        ${accountLinks}
      </nav>

      <div class="header__actions">
        <a href="wishlist.html" class="icon-btn ${page === "wishlist" ? "is-active" : ""}">
          ${icons.heart}
          <span class="cart-badge" id="wishlistBadge"></span>
        </a>
        <a href="cart.html" class="icon-btn ${isCart ? "is-active" : ""}">
          ${icons.cart}
          <span class="cart-badge" id="cartBadge"></span>
        </a>
        <button class="icon-btn menu-btn" id="menuBtn">${icons.menu}</button>
      </div>
    </div>`;

  const nav = document.querySelector("#mainNav");
  const menuBtn = document.querySelector("#menuBtn");

  menuBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuBtn.innerHTML = isOpen ? icons.close : icons.menu;
  });

  if (user) {
    document.querySelector("#userName").textContent = `Hi, ${user.name.split(" ")[0]}`;
    document.querySelector("#logoutBtn").addEventListener("click", () => {
      logout();
      goTo("index.html", "You are logged out");
    });
  }

  updateCartBadge();
  updateWishlistBadge();
}

// Close the mobile menu when clicking outside the header
document.addEventListener("click", (event) => {
  const header = document.querySelector("#siteHeader");
  if (event.composedPath().includes(header)) return;

  document.querySelector("#mainNav").classList.remove("is-open");
  document.querySelector("#menuBtn").innerHTML = icons.menu;
});

function renderFooter() {
  const categoryLinks = categories
    .map((category) => `<li><a href="products.html?category=${category}">${category}</a></li>`)
    .join("");

  document.querySelector("#siteFooter").innerHTML = `
    <div class="container footer__grid">
      <div>
        <a href="index.html" class="logo">Khalil<span>Store</span></a>
        <p>Phones, tablets and accessories, delivered to your door.</p>
      </div>
      <div>
        <h4>Shop</h4>
        <ul>${categoryLinks}</ul>
      </div>
      <div>
        <h4>Help</h4>
        <ul>
          <li><a href="cart.html">Your cart</a></li>
          <li><a href="wishlist.html">Your wishlist</a></li>
          <li><a href="contact.html">Contact us</a></li>
        </ul>
      </div>
    </div>
    <p class="footer__copy">&copy; ${new Date().getFullYear()} KhalilStore. Demo store for learning, not a real shop.</p>`;
}

// Product card

export function heartButtonHTML(id) {
  const active = isInWishlist(id) ? "is-active" : "";
  return `<button class="heart-btn ${active}" data-wishlist="${id}">${icons.heart}</button>`;
}

export function productCardHTML(product) {
  const badge = product.badge ? `<span class="badge">${product.badge}</span>` : "";

  return `
    <article class="card">
      <a href="product.html?id=${product.id}" class="card__link">
        ${badge}
        <img src="${product.image}" alt="${product.name}" class="product-img" />
        <div class="card__body">
          <span class="card__category">${product.category}</span>
          <h3 class="card__title">${product.name}</h3>
          <p class="card__price">${formatPrice(product.price)}</p>
        </div>
      </a>
      ${heartButtonHTML(product.id)}
      <button class="btn btn--dark card__add" data-add-to-cart="${product.id}">Add to cart</button>
    </article>`;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-to-cart]");
  if (!button) return;

  const product = getProductById(Number(button.dataset.addToCart));
  addToCart(product.id);
  showToast(`${product.name} added to cart`);
});

// Wishlist hearts

function updateHearts() {
  document.querySelectorAll("[data-wishlist]").forEach((button) => {
    button.classList.toggle("is-active", isInWishlist(Number(button.dataset.wishlist)));
  });
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-wishlist]");
  if (!button) return;

  const id = Number(button.dataset.wishlist);
  toggleWishlist(id);
  updateHearts();
  showToast(`${getProductById(id).name} ${isInWishlist(id) ? "added to" : "removed from"} wishlist`);
});

// The Back button can show an old copy of the page, so refresh the header and hearts
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  renderHeader();
  updateHearts();
});

// Order totals, used in the cart and the checkout

export function totalsHTML() {
  const { subtotal, discount, shipping, total } = getCartTotals();
  const discountRow =
    discount > 0
      ? `<div class="summary__row summary__discount"><span>Discount</span><span>−${formatPrice(discount)}</span></div>`
      : "";
  const shippingNote =
    shipping > 0
      ? `<p class="summary__note">Add ${formatPrice(FREE_SHIPPING_FROM - subtotal)} more for free shipping.</p>`
      : "";

  return `
    <div class="summary__row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
    ${discountRow}
    <div class="summary__row"><span>Shipping</span><span>${shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
    ${shippingNote}
    <div class="summary__row summary__total"><span>Total</span><span>${formatPrice(total)}</span></div>`;
}

// Forms

export function showErrors(form, errors) {
  form.querySelectorAll(".field").forEach((field) => {
    const message = errors[field.querySelector("input").name] || "";
    field.querySelector(".field__error").textContent = message;
    field.classList.toggle("has-error", message !== "");
  });
}

export function isEmail(text) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
}

// Toast message

let toastTimer;

export function showToast(message, type = "success") {
  const toast = document.querySelector("#toast");
  toast.innerHTML = type === "error" ? icons.close : icons.check;
  toast.append(message);
  toast.classList.toggle("toast--error", type === "error");
  toast.classList.add("is-visible");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
}

// Open another page and show the message there
export function goTo(url, message) {
  sessionStorage.setItem("khalilstore-message", message);
  location.replace(url);
}

function showSavedMessage() {
  const message = sessionStorage.getItem("khalilstore-message");
  if (!message) return;

  sessionStorage.removeItem("khalilstore-message");
  showToast(message);
}

renderHeader();
renderFooter();
showSavedMessage();
