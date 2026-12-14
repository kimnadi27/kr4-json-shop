import { loadProducts } from "./data.js";
import { updateCartBadges, addToCart } from "./cart.js";
import { initCatalog } from "./catalog.js";
import { initCartPage, createOrderSummary } from "./cart-page.js";
import { initProductPage } from "./product.js";
import { initOrderForm } from "./validation.js";

function initNavigation() {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#site-nav");
  if (!menuButton || !navigation) return;

  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
}

async function initPage() {
  initNavigation();
  updateCartBadges();

  const needsCatalogData = document.querySelector(
    "#product-grid, #product-detail, #cart-items, #order-form",
  );
  if (!needsCatalogData) return;

  try {
    const products = await loadProducts();
    initCatalog(products);
    initProductPage(products, addToCart);
    initCartPage(products);
    createOrderSummary(products);
    initOrderForm(products);
  } catch (error) {
    const catalogStatus = document.querySelector("#catalog-status");
    const productStatus = document.querySelector("#product-status");
    const message = "Не удалось загрузить данные. Обновите страницу или запустите проект через локальный веб-сервер.";

    [catalogStatus, productStatus].filter(Boolean).forEach((status) => {
      status.textContent = message;
      status.classList.remove("notice-info");
      status.classList.add("notice-error");
    });

    const cartItems = document.querySelector("#cart-items");
    if (cartItems) cartItems.textContent = message;
    const orderSummary = document.querySelector("#order-summary");
    if (orderSummary) orderSummary.textContent = message;
    console.error("Ошибка инициализации каталога:", error);
  }
}

initPage();
