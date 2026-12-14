export function initProductPage(products, addToCart) {
  const detail = document.querySelector("#product-detail");
  const status = document.querySelector("#product-status");
  const notFound = document.querySelector("#product-not-found");
  if (!detail || !status || !notFound) return;

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get("id"));
  const product = products.find((entry) => entry.id === productId);

  status.hidden = true;
  if (!product) {
    notFound.hidden = false;
    return;
  }

  const imageWrap = document.createElement("div");
  imageWrap.classList.add("product-detail-image");
  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.title;
  imageWrap.append(image);

  const copy = document.createElement("div");
  copy.classList.add("product-detail-copy");
  const category = document.createElement("span");
  category.classList.add("product-category");
  category.textContent = product.category;
  const heading = document.createElement("h1");
  heading.textContent = product.title;
  const description = document.createElement("p");
  description.textContent = product.description;
  const price = document.createElement("strong");
  price.classList.add("product-price");
  price.textContent = `${new Intl.NumberFormat("ru-RU").format(product.price)} ₽`;
  const specs = document.createElement("div");
  specs.classList.add("product-specs");
  specs.append(
    createSpec("Происхождение", product.origin),
    createSpec("Фасовка", product.weight),
    createSpec("Категория", product.category),
    createSpec("Наличие", product.isAvailable ? "Есть" : "Временно нет"),
  );

  const actions = document.createElement("div");
  actions.classList.add("card-actions");
  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.classList.add("button", "button-primary");
  addButton.textContent = product.isAvailable ? "Добавить в корзину" : "Нет в наличии";
  addButton.disabled = !product.isAvailable;
  addButton.addEventListener("click", () => {
    addToCart(product.id);
    addButton.textContent = "Добавлено в корзину";
  });
  const backLink = document.createElement("a");
  backLink.classList.add("button", "button-secondary");
  backLink.href = "catalog.html";
  backLink.textContent = "Назад в каталог";
  actions.append(addButton, backLink);
  copy.append(category, heading, description, price, specs, actions);
  detail.append(imageWrap, copy);
  detail.hidden = false;

  const breadcrumb = document.querySelector("#breadcrumb-product");
  if (breadcrumb) breadcrumb.textContent = product.title;
  document.title = `${product.title} — Фрукты&Ко`;
}

function createSpec(label, value) {
  const item = document.createElement("div");
  item.classList.add("spec-item");
  const labelElement = document.createElement("span");
  labelElement.textContent = label;
  const valueElement = document.createElement("strong");
  valueElement.textContent = value;
  item.append(labelElement, valueElement);
  return item;
}
