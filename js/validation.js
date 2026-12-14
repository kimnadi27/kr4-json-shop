import { clearCart, getCart, getPromoCode } from "./cart.js";

export function initOrderForm(products) {
  const form = document.querySelector("#order-form");
  if (!form) return;

  const fields = {
    name: form.elements.name,
    email: form.elements.email,
    phone: form.elements.phone,
    agreement: form.elements.agreement,
  };
  const errors = {
    name: document.querySelector("#name-error"),
    email: document.querySelector("#email-error"),
    phone: document.querySelector("#phone-error"),
    agreement: document.querySelector("#agreement-error"),
  };
  const summary = document.querySelector("#form-error-summary");
  const success = document.querySelector("#form-success");
  const jsonPreview = document.querySelector("#json-preview");
  const jsonOutput = document.querySelector("#json-output");

  function validateField(name) {
    const field = fields[name];
    let message = "";

    if (name === "name" && field.value.trim().length < 2) {
      message = "Введите имя длиной не менее двух символов.";
    }
    if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
      message = "Введите корректный адрес e-mail.";
    }
    if (name === "phone") {
      const digitCount = field.value.replace(/\D/g, "").length;
      if (digitCount < 10 || digitCount > 15) {
        message = "Введите номер телефона с 10–15 цифрами.";
      }
    }
    if (name === "agreement" && !field.checked) {
      message = "Для продолжения нужно отметить согласие.";
    }

    errors[name].textContent = message;
    if (name !== "agreement") {
      field.closest(".field-group")?.classList.toggle("has-error", Boolean(message));
      field.setAttribute("aria-invalid", String(Boolean(message)));
    }

    return !message;
  }

  Object.entries(fields).forEach(([name, field]) => {
    const eventName = name === "agreement" ? "change" : "input";
    field.addEventListener(eventName, () => validateField(name));
    field.addEventListener("blur", () => validateField(name));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    success.hidden = true;
    const isFormValid = Object.keys(fields)
      .map((name) => validateField(name))
      .every(Boolean);

    if (!isFormValid) {
      summary.textContent = "Проверьте поля, отмеченные сообщениями об ошибке.";
      summary.hidden = false;
      form.querySelector('[aria-invalid="true"], #personal-data:not(:checked)')?.focus();
      return;
    }

    summary.hidden = true;
    const cartItems = getCart()
      .map((item) => {
        const product = products.find((entry) => entry.id === item.id);
        if (!product) return null;
        return {
          productId: product.id,
          title: product.title,
          quantity: item.quantity,
          unitPrice: product.price,
          lineTotal: product.price * item.quantity,
        };
      })
      .filter(Boolean);
    const subtotal = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const promoCode = getPromoCode();
    const discount = promoCode === "FRUIT10" ? Math.round(subtotal * 0.1) : 0;
    const orderPayload = {
      customer: {
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        phone: fields.phone.value.trim(),
      },
      comment: form.elements.comment.value.trim(),
      items: cartItems,
      promoCode: promoCode || null,
      total: subtotal - discount,
      createdAt: new Date().toISOString(),
    };

    // Показываем форму JSON в интерфейсе; реальные контакты никуда не отправляются.
    jsonOutput.textContent = JSON.stringify(orderPayload, null, 2);
    jsonPreview.hidden = false;
    success.textContent = "Заявка проверена и подготовлена в формате JSON. Серверная отправка не настроена.";
    success.hidden = false;
    clearCart();
  });
}
