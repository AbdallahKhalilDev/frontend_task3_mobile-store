import { getProductById } from "./data.js";
import { getCart, saveCart, getCartTotals } from "./cart.js";
import { getCurrentUser } from "./auth.js";
import { icons, formatPrice, totalsHTML, showErrors, isEmail } from "./ui.js";

function reviewItemHTML(item) {
  const product = getProductById(item.id);

  return `
    <li class="summary__row">
      <span>${item.qty} × ${product.name}</span>
      <span>${formatPrice(product.price * item.qty)}</span>
    </li>`;
}

function renderReview() {
  const cart = getCart();
  if (cart.length === 0) return location.replace("cart.html");

  document.querySelector("#reviewItems").innerHTML = cart.map(reviewItemHTML).join("");
  document.querySelector("#reviewTotals").innerHTML = totalsHTML();
}

function isPhone(text) {
  return /^\+?\d{8,15}$/.test(text.replace(/[\s()-]/g, ""));
}

function getErrors({ name, email, phone, city, address }) {
  const errors = {};

  if (name.trim().length < 2) errors.name = "Enter your name";
  if (!isEmail(email)) errors.email = "Enter a valid email, e.g. name@example.com";
  if (!isPhone(phone)) errors.phone = "Enter a valid phone number, 8 to 15 digits";
  if (city.trim().length < 2) errors.city = "Enter your city";
  if (address.trim().length < 5) errors.address = "Enter your street and building";

  return errors;
}

function showSuccess({ name, city, address, payment }, total) {
  const paymentText = payment === "cash" ? "to pay in cash on delivery" : "paid with the demo card";

  document.querySelector("#checkoutTitle").textContent = "Order confirmed";
  document.querySelector("#checkoutMessage").innerHTML = `
    <div class="empty-state">
      <div class="empty-state__icon">${icons.check}</div>
      <h2 id="thanks"></h2>
      <p id="orderInfo"></p>
      <p>This is a demo store, so nothing will be charged or delivered.</p>
      <a href="products.html" class="btn btn--accent">Continue shopping</a>
    </div>`;

  document.querySelector("#thanks").textContent = `Thank you, ${name.trim()}!`;
  document.querySelector("#orderInfo").textContent =
    `Total: ${formatPrice(total)}, ${paymentText}. Delivery to ${address.trim()}, ${city.trim()}.`;
  window.scrollTo(0, 0);
}

export function showCheckout() {
  const form = document.querySelector("#checkoutForm");
  const user = getCurrentUser();

  if (user) {
    form.elements.name.value = user.name;
    form.elements.email.value = user.email;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const errors = getErrors(data);

    showErrors(form, errors);
    if (Object.keys(errors).length > 0) {
      form.querySelector(".has-error input").focus();
      return;
    }

    const { total } = getCartTotals();
    saveCart([]);
    form.hidden = true;
    showSuccess(data, total);
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted && !form.hidden) renderReview();
  });

  renderReview();
  document.querySelector("#checkoutMessage").innerHTML = "";
  form.hidden = false;
}
