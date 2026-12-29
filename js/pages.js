import { categories, products, getProductById, loadProducts } from "./data.js";
import {
  FREE_SHIPPING_FROM,
  getCart,
  saveCart,
  addToCart,
  changeQty,
  removeFromCart,
  getCoupon,
  applyCoupon,
  removeCoupon,
  updateCartBadge,
} from "./cart.js";
import { getWishlist, updateWishlistBadge } from "./wishlist.js";
import { findUser, register, login, getCurrentUser } from "./auth.js";
import { showCheckout } from "./checkout.js";
import {
  icons,
  page,
  formatPrice,
  productCardHTML,
  heartButtonHTML,
  totalsHTML,
  showErrors,
  isEmail,
  showToast,
  goTo,
} from "./ui.js";

/* Home */

function showHome() {
  const featured = [1, 4, 5, 2].map(getProductById);
  document.querySelector("#featuredGrid").innerHTML = featured.map(productCardHTML).join("");

  document.querySelector("#categoryGrid").innerHTML = categories
    .map((category) => {
      const items = products.filter((product) => product.category === category);
      return `
        <a href="products.html?category=${category}" class="category-tile">
          <img src="${items[0].image}" alt="${category}" class="product-img" />
          <span class="category-tile__name">${category}</span>
          <span class="category-tile__count">${items.length} products</span>
        </a>`;
    })
    .join("");
}

// shop

function showShop() {
  const searchInput = document.querySelector("#searchInput");
  const filters = document.querySelector("#filters");
  const sortSelect = document.querySelector("#sortSelect");
  let activeCategory = new URLSearchParams(location.search).get("category") || "All";

  function render() {
    const term = searchInput.value.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory = activeCategory === "All" || product.category === activeCategory;
      const matchesSearch = product.name.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });

    if (sortSelect.value === "low") list.sort((a, b) => a.price - b.price);
    if (sortSelect.value === "high") list.sort((a, b) => b.price - a.price);

    filters.innerHTML = ["All", ...categories]
      .map((category) => {
        const active = category === activeCategory ? "is-active" : "";
        return `<button class="chip ${active}" data-category="${category}">${category}</button>`;
      })
      .join("");

    document.querySelector("#productsGrid").innerHTML = list.map(productCardHTML).join("");
    document.querySelector("#resultCount").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
    document.querySelector("#noResults").hidden = list.length > 0;
  }

  searchInput.addEventListener("input", render);
  sortSelect.addEventListener("change", render);

  filters.addEventListener("click", (event) => {
    if (!event.target.dataset.category) return;
    activeCategory = event.target.dataset.category;
    render();
  });

  document.querySelector("#clearFilters").addEventListener("click", () => {
    searchInput.value = "";
    sortSelect.value = "";
    activeCategory = "All";
    render();
  });

  render();
}

// product details

function showProduct() {
  const details = document.querySelector("#productDetails");
  const id = Number(new URLSearchParams(location.search).get("id"));
  const product = getProductById(id);

  if (!product) {
    details.innerHTML = `
      <div class="empty-state">
        <h1>Product not found</h1>
        <a href="products.html" class="btn btn--accent">Back to the shop</a>
      </div>`;
    return;
  }

  document.title = `${product.name} | KhalilStore`;

  details.innerHTML = `
    <a href="products.html" class="back-link">&larr; Back to shop</a>
    <div class="details">
      <img src="${product.image}" alt="${product.name}" class="product-img product-img--large" />

      <div class="details__info">
        <a href="products.html?category=${product.category}" class="card__category">${product.category}</a>
        <h1>${product.name}</h1>
        <p class="details__price">${formatPrice(product.price)}</p>
        <p class="details__desc">${product.description}</p>

        <h2 class="details__subtitle">Key specs</h2>
        <ul class="specs">${product.specs.map((spec) => `<li>${spec}</li>`).join("")}</ul>

        <div class="details__buy">
          <div class="qty">
            <button class="qty__btn" id="qtyMinus">−</button>
            <span class="qty__value" id="qtyValue">1</span>
            <button class="qty__btn" id="qtyPlus">+</button>
          </div>
          <button class="btn btn--accent btn--grow" id="addBtn">Add to cart</button>
          ${heartButtonHTML(product.id)}
        </div>
        <p class="details__note">Free shipping on orders over $${FREE_SHIPPING_FROM}</p>
      </div>
    </div>`;

  let qty = 1;

  function setQty(newQty) {
    if (newQty < 1 || newQty > 10) return;
    qty = newQty;
    document.querySelector("#qtyValue").textContent = qty;
  }

  document.querySelector("#qtyMinus").addEventListener("click", () => setQty(qty - 1));
  document.querySelector("#qtyPlus").addEventListener("click", () => setQty(qty + 1));
  document.querySelector("#addBtn").addEventListener("click", () => {
    addToCart(product.id, qty);
    showToast(`${qty} × ${product.name} added to cart`);
  });

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  document.querySelector("#relatedGrid").innerHTML = related.map(productCardHTML).join("");
  document.querySelector("#relatedSection").hidden = false;
}

// Cart

function cartItemHTML(item) {
  const product = getProductById(item.id);

  return `
    <li class="cart-item">
      <a href="product.html?id=${product.id}">
        <img src="${product.image}" alt="${product.name}" class="product-img" />
      </a>

      <div class="cart-item__info">
        <a href="product.html?id=${product.id}" class="cart-item__name">${product.name}</a>
        <span class="cart-item__unit">${formatPrice(product.price)} each</span>

        <div class="qty qty--small">
          <button class="qty__btn" data-action="decrease" data-id="${product.id}">−</button>
          <span class="qty__value">${item.qty}</span>
          <button class="qty__btn" data-action="increase" data-id="${product.id}">+</button>
        </div>
      </div>

      <div class="cart-item__end">
        <strong>${formatPrice(product.price * item.qty)}</strong>
        <button class="icon-btn icon-btn--danger" data-action="remove" data-id="${product.id}">${icons.trash}</button>
      </div>
    </li>`;
}

function couponHTML() {
  const coupon = getCoupon();

  if (coupon) {
    return `
      <div class="summary__row coupon-applied">
        <span><strong>${coupon.code}</strong> (${coupon.percent}% off)</span>
        <button class="text-btn" data-action="removeCoupon">Remove</button>
      </div>`;
  }

  return `
    <form class="coupon">
      <input type="text" name="code" placeholder="Coupon code" autocomplete="off" />
      <button class="btn btn--dark">Apply</button>
    </form>`;
}

function renderCart() {
  const cartContent = document.querySelector("#cartContent");
  const cart = getCart();

  if (cart.length === 0) {
    cartContent.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">${icons.cart}</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <a href="products.html" class="btn btn--accent">Start shopping</a>
      </div>`;
    return;
  }

  cartContent.innerHTML = `
    <div class="cart-layout">
      <ul class="cart-list">${cart.map(cartItemHTML).join("")}</ul>

      <aside class="summary">
        <h2>Order summary</h2>
        ${couponHTML()}
        ${totalsHTML()}
        <a href="checkout.html" class="btn btn--accent btn--full">Checkout</a>
        <button class="btn btn--ghost btn--full" data-action="clear">Clear cart</button>
      </aside>
    </div>`;
}

function showCart() {
  const cartContent = document.querySelector("#cartContent");

  cartContent.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "increase") changeQty(id, 1);
    if (action === "decrease") changeQty(id, -1);
    if (action === "remove") {
      removeFromCart(id);
      showToast(`${getProductById(id).name} removed`);
    }
    if (action === "clear") {
      saveCart([]);
      showToast("Cart cleared");
    }
    if (action === "removeCoupon") {
      removeCoupon();
      showToast("Coupon removed");
    }

    renderCart();
  });

  cartContent.addEventListener("submit", (event) => {
    event.preventDefault();
    const code = event.target.elements.code.value;

    if (!code.trim()) return showToast("Enter a coupon code", "error");
    if (!applyCoupon(code)) return showToast("This coupon code is not valid", "error");

    showToast(`Coupon applied: ${getCoupon().percent}% off`);
    renderCart();
  });

  // Coming back with the Back button can show old items
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) renderCart();
  });

  renderCart();
}

// Wishlist

function renderWishlist() {
  const content = document.querySelector("#wishlistContent");
  const saved = getWishlist().map((id) => getProductById(id));

  if (saved.length === 0) {
    content.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">${icons.heart}</div>
        <h2>Your wishlist is empty</h2>
        <p>Tap the heart on a product to save it here.</p>
        <a href="products.html" class="btn btn--accent">Browse products</a>
      </div>`;
    return;
  }

  content.innerHTML = `<div class="product-grid">${saved.map(productCardHTML).join("")}</div>`;
}

function showWishlist() {
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-wishlist]")) renderWishlist();
  });

  renderWishlist();
}

// Register & login

function showRegister() {
  if (getCurrentUser()) return location.replace("index.html");
  const form = document.querySelector("#registerForm");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { name, email, password, confirmPassword } = Object.fromEntries(new FormData(form));
    const errors = {};

    if (name.trim().length < 2) errors.name = "Enter your name";
    if (!isEmail(email)) errors.email = "Enter a valid email, e.g. name@example.com";
    else if (findUser(email)) errors.email = "This email already has an account";
    if (password.length < 6) errors.password = "Use at least 6 characters";
    if (confirmPassword !== password) errors.confirmPassword = "The passwords don't match";

    showErrors(form, errors);
    if (Object.keys(errors).length > 0) return;

    register(name, email, password);
    goTo("index.html", `Welcome, ${name.trim()}!`);
  });
}

function showLogin() {
  if (getCurrentUser()) return location.replace("index.html");
  const form = document.querySelector("#loginForm");
  const loginError = document.querySelector("#loginError");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(form));
    const errors = {};

    if (!isEmail(email)) errors.email = "Enter a valid email, e.g. name@example.com";
    if (!password) errors.password = "Enter your password";

    showErrors(form, errors);
    loginError.textContent = "";
    if (Object.keys(errors).length > 0) return;

    if (login(email, password)) {
      goTo("index.html", `Welcome back, ${getCurrentUser().name}!`);
    } else {
      loginError.textContent = "Wrong email or password";
    }
  });
}

// Contact
function showContact() {
  const form = document.querySelector("#contactForm");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.querySelector("#name").value;
    document.querySelector("#formSuccess").textContent =
      `Thanks, ${name}! This is a demo store, so your message was not really sent.`;
    form.reset();
  });
}

// Loading error

function showLoadError() {
  document.querySelectorAll(".loader").forEach((loader) => {
    loader.outerHTML = `
      <div class="empty-state">
        <h2>Couldn't load the products</h2>
        <p>Check your connection and try again.</p>
        <button class="btn btn--accent" data-retry>Try again</button>
      </div>`;
  });

  document.querySelectorAll("[data-retry]").forEach((button) => {
    button.addEventListener("click", () => location.reload());
  });
}

// Run the function of the current page 

async function start() {
  if (page === "contact") showContact();
  if (page === "register") showRegister();
  if (page === "login") showLogin();

  try {
    await loadProducts();
  } catch (error) {
    console.error(error);
    showLoadError();
    return;
  }

  updateCartBadge();
  updateWishlistBadge();

  if (page === "home") showHome();
  if (page === "products") showShop();
  if (page === "product") showProduct();
  if (page === "cart") showCart();
  if (page === "checkout") showCheckout();
  if (page === "wishlist") showWishlist();
}

start();
