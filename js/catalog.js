import { addToCart, getFavoriteIds, toggleFavorite } from "./cart.js";

const PAGE_SIZE = 6;

export function initCatalog(products) {
  const grid = document.querySelector("#product-grid");
  const searchInput = document.querySelector("#product-search");
  const categorySelect = document.querySelector("#category-filter");
  const sortSelect = document.querySelector("#sort-products");
  const resultCount = document.querySelector("#results-count");
  const status = document.querySelector("#catalog-status");
  const emptyState = document.querySelector("#empty-state");
  const emptyDescription = document.querySelector("#empty-description");
  const pagination = document.querySelector("#catalog-pagination");
  const pageIndicator = document.querySelector("#page-indicator");
  const previousButton = document.querySelector("#previous-page");
  const nextButton = document.querySelector("#next-page");
  const resetButtons = [
    document.querySelector("#reset-filters"),
    document.querySelector("#empty-reset"),
  ].filter(Boolean);

  if (!grid || !searchInput || !categorySelect || !sortSelect) return;

  const categories = [...new Set(products.map((product) => product.category))]
    .sort((a, b) => a.localeCompare(b, "ru"));

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.append(option);
  });

  const state = {
    query: "",
    category: "all",
    sort: "default",
    page: 1,
  };

  function getVisibleProducts() {
    const normalizedQuery = state.query.trim().toLocaleLowerCase("ru");
    const filteredProducts = products.filter((product) => {
      const matchesName = product.title
        .toLocaleLowerCase("ru")
        .includes(normalizedQuery);
      const matchesCategory =
        state.category === "all" || product.category === state.category;

      return matchesName && matchesCategory;
    });

    switch (state.sort) {
      case "price-asc":
        return [...filteredProducts].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...filteredProducts].sort((a, b) => b.price - a.price);
      case "title-asc":
        return [...filteredProducts].sort((a, b) =>
          a.title.localeCompare(b.title, "ru"),
        );
      default:
        return filteredProducts;
    }
  }

  function createProductCard(product, favoriteIds) {
    const article = document.createElement("article");
    article.classList.add("product-card");
    article.dataset.productId = String(product.id);

    const imageWrap = document.createElement("div");
    imageWrap.classList.add("product-image-wrap");

    const imageLink = document.createElement("a");
    imageLink.classList.add("product-image-link");
    imageLink.href = `product.html?id=${encodeURIComponent(product.id)}`;
    imageLink.setAttribute("aria-label", `Подробнее: ${product.title}`);

    const image = document.createElement("img");
    image.classList.add("product-image");
    image.src = product.image;
    image.alt = product.title;
    image.loading = "lazy";
    imageLink.append(image);

    const favoriteButton = document.createElement("button");
    favoriteButton.classList.add("favorite-button");
    favoriteButton.type = "button";
    favoriteButton.dataset.action = "favorite";
    favoriteButton.dataset.productId = String(product.id);
    favoriteButton.textContent = favoriteIds.includes(product.id) ? "♥" : "♡";
    favoriteButton.classList.toggle(
      "is-favorite",
      favoriteIds.includes(product.id),
    );
    favoriteButton.setAttribute(
      "aria-label",
      favoriteIds.includes(product.id)
        ? `Убрать ${product.title} из избранного`
        : `Добавить ${product.title} в избранное`,
    );

    imageWrap.append(imageLink, favoriteButton);

    const body = document.createElement("div");
    body.classList.add("product-card-body");

    const category = document.createElement("span");
    category.classList.add("product-category");
    category.textContent = product.category;

    const heading = document.createElement("h2");
    heading.classList.add("product-card-title");
    const titleLink = document.createElement("a");
    titleLink.href = imageLink.href;
    titleLink.textContent = product.title;
    heading.append(titleLink);

    const description = document.createElement("p");
    description.classList.add("product-card-description");
    description.textContent = product.description;

    const bottom = document.createElement("div");
    bottom.classList.add("product-card-bottom");

    const price = document.createElement("span");
    price.classList.add("product-price");
    price.textContent = `${product.price} ₽`;
    const unit = document.createElement("span");
    unit.classList.add("product-unit");
    unit.textContent = " / кг";
    price.append(unit);

    const availability = document.createElement("span");
    availability.classList.add("availability");
    availability.classList.toggle("is-unavailable", !product.isAvailable);
    availability.textContent = product.isAvailable
      ? "Есть в наличии"
      : "Временно нет";

    const actions = document.createElement("div");
    actions.classList.add("card-actions");

    const detailsLink = document.createElement("a");
    detailsLink.classList.add("button", "button-secondary", "button-small");
    detailsLink.href = imageLink.href;
    detailsLink.textContent = "Подробнее";

    const addButton = document.createElement("button");
    addButton.classList.add("button", "button-primary", "button-small");
    addButton.type = "button";
    addButton.dataset.action = "add-to-cart";
    addButton.dataset.productId = String(product.id);
    addButton.textContent = product.isAvailable ? "В корзину" : "Нет в наличии";
    addButton.disabled = !product.isAvailable;

    actions.append(detailsLink, addButton);
    bottom.append(price);
    body.append(category, heading, description, bottom, availability, actions);
    article.append(imageWrap, body);

    return article;
  }

  function render() {
    const visibleProducts = getVisibleProducts();
    const pageCount = Math.max(1, Math.ceil(visibleProducts.length / PAGE_SIZE));
    state.page = Math.min(state.page, pageCount);
    const firstIndex = (state.page - 1) * PAGE_SIZE;
    const pageProducts = visibleProducts.slice(firstIndex, firstIndex + PAGE_SIZE);
    const favoriteIds = getFavoriteIds();

    grid.replaceChildren();
    pageProducts.forEach((product) => {
      grid.append(createProductCard(product, favoriteIds));
    });

    resultCount.textContent = `Найдено товаров: ${visibleProducts.length}`;
    status.hidden = true;
    emptyState.hidden = visibleProducts.length > 0;
    grid.hidden = visibleProducts.length === 0;

    if (visibleProducts.length === 0) {
      emptyDescription.textContent = state.query || state.category !== "all"
        ? "По этим условиям товары не нашлись. Очистите поиск или выберите другую категорию."
        : "Сейчас каталог пуст. Попробуйте открыть его немного позже.";
    }

    pagination.hidden = visibleProducts.length <= PAGE_SIZE;
    pageIndicator.textContent = `Страница ${state.page} из ${pageCount}`;
    previousButton.disabled = state.page === 1;
    nextButton.disabled = state.page === pageCount;
  }

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    state.page = 1;
    render();
  });

  categorySelect.addEventListener("change", () => {
    state.category = categorySelect.value;
    state.page = 1;
    render();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    state.page = 1;
    render();
  });

  previousButton.addEventListener("click", () => {
    state.page -= 1;
    render();
  });

  nextButton.addEventListener("click", () => {
    state.page += 1;
    render();
  });

  resetButtons.forEach((button) =>
    button.addEventListener("click", () => {
      searchInput.value = "";
      categorySelect.value = "all";
      sortSelect.value = "default";
      state.query = "";
      state.category = "all";
      state.sort = "default";
      state.page = 1;
      render();
    }),
  );

  // Делегирование: один обработчик работает для всех карточек, даже после перерисовки.
  grid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button || !grid.contains(button)) return;

    const productId = Number(button.dataset.productId);
    if (button.dataset.action === "add-to-cart") {
      addToCart(productId);
      button.textContent = "Добавлено";
      window.setTimeout(() => {
        if (button.isConnected) button.textContent = "В корзину";
      }, 900);
    }

    if (button.dataset.action === "favorite") {
      toggleFavorite(productId);
      render();
    }
  });

  render();
}
