const CART_KEY = "frukty-ko-cart-v1";
const FAVORITES_KEY = "frukty-ko-favorites-v1";
const PROMO_KEY = "frukty-ko-promo-v1";

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // При заблокированном хранилище корзина остаётся доступна до перезагрузки.
  }
}

export function getCart() {
  const cart = readStorage(CART_KEY, []);
  return Array.isArray(cart) ? cart : [];
}

export function saveCart(cart) {
  writeStorage(CART_KEY, cart);
  updateCartBadges();
}

export function addToCart(productId) {
  const cart = getCart();
  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }

  saveCart(cart);
}

export function changeCartQuantity(productId, change) {
  const updatedCart = getCart()
    .map((item) =>
      item.id === productId
        ? { ...item, quantity: item.quantity + change }
        : item,
    )
    .filter((item) => item.quantity > 0);

  saveCart(updatedCart);
}

export function removeFromCart(productId) {
  saveCart(getCart().filter((item) => item.id !== productId));
}

export function getFavoriteIds() {
  const favorites = readStorage(FAVORITES_KEY, []);
  return Array.isArray(favorites) ? favorites : [];
}

export function toggleFavorite(productId) {
  const favorites = getFavoriteIds();
  const updatedFavorites = favorites.includes(productId)
    ? favorites.filter((id) => id !== productId)
    : [...favorites, productId];

  writeStorage(FAVORITES_KEY, updatedFavorites);
  return updatedFavorites;
}

export function getPromoCode() {
  return readStorage(PROMO_KEY, "");
}

export function setPromoCode(code) {
  writeStorage(PROMO_KEY, code);
}

export function clearCart() {
  saveCart([]);
  setPromoCode("");
}

export function updateCartBadges() {
  const itemCount = getCart().reduce((total, item) => total + item.quantity, 0);

  document.querySelectorAll("[data-cart-count]").forEach((badge) => {
    badge.textContent = String(itemCount);
  });
}
