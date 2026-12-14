import {
  changeCartQuantity,
  clearCart,
  getCart,
  getPromoCode,
  removeFromCart,
  setPromoCode,
} from "./cart.js";

const formatPrice = (amount) => `${new Intl.NumberFormat("ru-RU").format(amount)} ₽`;

function getCartProducts(cart, products) {
  return cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean);
}

export function initCartPage(products) {
  const itemsContainer = document.querySelector("#cart-items");
  const summaryContainer = document.querySelector("#cart-summary");
  const notice = document.querySelector("#cart-notice");
  if (!itemsContainer || !summaryContainer) return;

  function render() {
    const cartProducts = getCartProducts(getCart(), products);
    itemsContainer.replaceChildren();
    summaryContainer.replaceChildren();

    if (cartProducts.length === 0) {
      const empty = document.createElement("section");
      empty.classList.add("empty-state");
      const heading = document.createElement("h2");
      heading.textContent = "В корзине пока пусто";
      const text = document.createElement("p");
      text.textContent = "Добавьте товары в каталоге — здесь появится состав и сумма заказа.";
      const link = document.createElement("a");
      link.classList.add("button", "button-primary");
      link.href = "catalog.html";
      link.textContent = "Перейти в каталог";
      empty.append(heading, text, link);
      itemsContainer.append(empty);
      return;
    }

    cartProducts.forEach((product) => {
      const row = document.createElement("article");
      row.classList.add("cart-row");
      const main = document.createElement("div");
      main.classList.add("cart-row-main");
      const image = document.createElement("img");
      image.classList.add("cart-row-image");
      image.src = product.image;
      image.alt = product.title;
      const description = document.createElement("div");
      const title = document.createElement("h2");
      title.classList.add("cart-row-title");
      title.textContent = product.title;
      const price = document.createElement("p");
      price.classList.add("cart-row-price");
      price.textContent = `${formatPrice(product.price)} × ${product.quantity} = ${formatPrice(product.price * product.quantity)}`;
      description.append(title, price);
      main.append(image, description);

      const actions = document.createElement("div");
      actions.classList.add("cart-row-actions");
      const quantity = document.createElement("div");
      quantity.classList.add("quantity-control");
      quantity.setAttribute("aria-label", `Количество: ${product.title}`);
      quantity.append(
        createActionButton("−", "decrease", product.id, `Уменьшить количество: ${product.title}`),
      );
      const quantityValue = document.createElement("span");
      quantityValue.classList.add("quantity-value");
      quantityValue.textContent = String(product.quantity);
      quantity.append(
        quantityValue,
        createActionButton("+", "increase", product.id, `Увеличить количество: ${product.title}`),
      );
      const remove = createActionButton("Убрать", "remove", product.id, `Убрать ${product.title} из корзины`);
      remove.classList.add("button", "button-danger", "button-small");
      actions.append(quantity, remove);
      row.append(main, actions);
      itemsContainer.append(row);
    });

    const subtotal = cartProducts.reduce(
      (sum, product) => sum + product.price * product.quantity,
      0,
    );
    const promoCode = getPromoCode();
    const discount = promoCode === "FRUIT10" ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal - discount;

    const heading = document.createElement("h2");
    heading.textContent = "Ваш заказ";
    summaryContainer.append(heading);
    summaryContainer.append(
      createSummaryLine("Товары", formatPrice(subtotal)),
    );
    if (discount > 0) {
      summaryContainer.append(
        createSummaryLine("Скидка FRUIT10", `− ${formatPrice(discount)}`),
      );
    }
    const totalLine = createSummaryLine("Итого", formatPrice(total));
    totalLine.classList.add("summary-total");
    summaryContainer.append(totalLine);

    const promoForm = document.createElement("form");
    promoForm.classList.add("promo-form");
    promoForm.setAttribute("aria-label", "Промокод");
    const promoInput = document.createElement("input");
    promoInput.name = "promo";
    promoInput.placeholder = "Промокод";
    promoInput.value = promoCode;
    promoInput.setAttribute("aria-label", "Промокод");
    const promoButton = document.createElement("button");
    promoButton.classList.add("button", "button-secondary", "button-small");
    promoButton.type = "submit";
    promoButton.textContent = "Применить";
    promoForm.append(promoInput, promoButton);
    const hint = document.createElement("p");
    hint.classList.add("promo-hint");
    hint.textContent = "Для скидки 10% введите FRUIT10.";
    summaryContainer.append(promoForm, hint);

    const checkoutLink = document.createElement("a");
    checkoutLink.classList.add("button", "button-primary");
    checkoutLink.href = "order.html";
    checkoutLink.textContent = "Оформить заявку";
    summaryContainer.append(checkoutLink);

    promoForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const enteredCode = promoInput.value.trim().toUpperCase();
      setPromoCode(enteredCode === "FRUIT10" ? enteredCode : "");
      notice.hidden = false;
      notice.textContent = enteredCode === "FRUIT10"
        ? "Промокод принят: скидка 10% применена."
        : "Такого промокода нет. Проверьте написание и попробуйте ещё раз.";
      notice.classList.toggle("notice-success", enteredCode === "FRUIT10");
      notice.classList.toggle("notice-error", enteredCode !== "FRUIT10");
      render();
    });
  }

  itemsContainer.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = Number(button.dataset.productId);

    if (button.dataset.action === "increase") changeCartQuantity(id, 1);
    if (button.dataset.action === "decrease") changeCartQuantity(id, -1);
    if (button.dataset.action === "remove") removeFromCart(id);
    render();
  });

  render();
}

export function createOrderSummary(products) {
  const summary = document.querySelector("#order-summary");
  if (!summary) return;

  const cartProducts = getCartProducts(getCart(), products);
  const subtotal = cartProducts.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0,
  );
  const discount = getPromoCode() === "FRUIT10" ? Math.round(subtotal * 0.1) : 0;
  const heading = document.createElement("h2");
  heading.textContent = "Состав заказа";
  const list = document.createElement("ul");
  list.classList.add("order-items-list");

  cartProducts.forEach((product) => {
    const line = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = `${product.title} × ${product.quantity}`;
    const price = document.createElement("strong");
    price.textContent = formatPrice(product.price * product.quantity);
    line.append(name, price);
    list.append(line);
  });

  const total = createSummaryLine("Итого", formatPrice(subtotal - discount));
  total.classList.add("summary-total");
  summary.append(heading, list, total);
}

function createSummaryLine(label, value) {
  const line = document.createElement("div");
  line.classList.add("summary-line");
  const labelElement = document.createElement("span");
  labelElement.textContent = label;
  const valueElement = document.createElement("strong");
  valueElement.textContent = value;
  line.append(labelElement, valueElement);
  return line;
}

function createActionButton(text, action, productId, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = action;
  button.dataset.productId = String(productId);
  button.setAttribute("aria-label", label);
  button.textContent = text;
  if (action !== "increase" && action !== "decrease") {
    button.classList.add("button", "button-secondary", "button-small");
  }
  return button;
}
