// Учебный массив по требованиям КР №4 и резервные данные каталога.
// Основной источник при работе через HTTP — data/products.json.
export const products = [
  {
    "id": 1,
    "title": "Яблоки Гала",
    "category": "Яблоки",
    "price": 189,
    "isAvailable": true,
    "image": "images/fruits/apple.jpeg",
    "description": "Сладкие хрустящие яблоки из садов Краснодарского края.",
    "origin": "Краснодарский край",
    "weight": "1 кг"
  },
  {
    "id": 2,
    "title": "Бананы",
    "category": "Тропические",
    "price": 99,
    "isAvailable": true,
    "image": "images/fruits/banana.jpeg",
    "description": "Спелые бананы из Эквадора, готовые к употреблению.",
    "origin": "Эквадор",
    "weight": "1 кг"
  },
  {
    "id": 3,
    "title": "Апельсины",
    "category": "Цитрусовые",
    "price": 149,
    "isAvailable": true,
    "image": "images/fruits/orange.jpeg",
    "description": "Сочные апельсины с ярким ароматом, отлично подходят для сока.",
    "origin": "Египет",
    "weight": "1 кг"
  },
  {
    "id": 4,
    "title": "Клубника",
    "category": "Ягоды",
    "price": 490,
    "isAvailable": true,
    "image": "images/fruits/strawberry.jpeg",
    "description": "Ароматная ягода, собранная в день доставки.",
    "origin": "Подмосковье",
    "weight": "500 г"
  },
  {
    "id": 5,
    "title": "Виноград кишмиш",
    "category": "Ягоды",
    "price": 320,
    "isAvailable": true,
    "image": "images/fruits/grapes.jpeg",
    "description": "Сладкий виноград без косточек, гроздья отобраны вручную.",
    "origin": "Узбекистан",
    "weight": "1 кг"
  },
  {
    "id": 6,
    "title": "Арбуз",
    "category": "Сезонные",
    "price": 65,
    "isAvailable": true,
    "image": "images/fruits/watermelon.jpeg",
    "description": "Арбуз с тонкой коркой и сладкой красной мякотью.",
    "origin": "Астраханская область",
    "weight": "1 кг"
  },
  {
    "id": 7,
    "title": "Груши конференц",
    "category": "Груши",
    "price": 229,
    "isAvailable": true,
    "image": "images/fruits/pear.svg",
    "description": "Нежные медовые груши с сочной мякотью.",
    "origin": "Краснодарский край",
    "weight": "1 кг"
  },
  {
    "id": 8,
    "title": "Лимоны",
    "category": "Цитрусовые",
    "price": 179,
    "isAvailable": true,
    "image": "images/fruits/lemon.svg",
    "description": "Ароматные лимоны с тонкой кожурой.",
    "origin": "Турция",
    "weight": "1 кг"
  },
  {
    "id": 9,
    "title": "Черешня",
    "category": "Ягоды",
    "price": 560,
    "isAvailable": false,
    "image": "images/fruits/cherry.svg",
    "description": "Крупная сладкая черешня. Сейчас временно закончилась.",
    "origin": "Дагестан",
    "weight": "500 г"
  },
  {
    "id": 10,
    "title": "Манго",
    "category": "Тропические",
    "price": 390,
    "isAvailable": true,
    "image": "images/fruits/mango.svg",
    "description": "Спелое ароматное манго с мягкой сладкой мякотью.",
    "origin": "Перу",
    "weight": "1 шт."
  },
  {
    "id": 11,
    "title": "Сливы",
    "category": "Сезонные",
    "price": 210,
    "isAvailable": true,
    "image": "images/fruits/plum.svg",
    "description": "Сочные сезонные сливы с насыщенным вкусом.",
    "origin": "Краснодарский край",
    "weight": "1 кг"
  },
  {
    "id": 12,
    "title": "Яблоки Гренни Смит",
    "category": "Яблоки",
    "price": 205,
    "isAvailable": true,
    "image": "images/fruits/apple.jpeg",
    "description": "Хрустящие кисло-сладкие зелёные яблоки.",
    "origin": "Краснодарский край",
    "weight": "1 кг"
  }
];

const PRODUCTS_URL = "data/products.json";

/** Загружает каталог GET-запросом и разбирает тело ответа как JSON. */
export async function loadProducts() {
  try {
    const response = await fetch(PRODUCTS_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Не удалось загрузить каталог: HTTP ${response.status}`);
    }

    const loadedProducts = await response.json();

    if (!Array.isArray(loadedProducts)) {
      throw new TypeError("В JSON каталога ожидался массив товаров.");
    }

    return loadedProducts;
  } catch (error) {
    console.warn("JSON-каталог недоступен, используются резервные данные.", error);
    return products;
  }
}

/** Универсальный пример POST-запроса JSON; для работы нужен адрес backend API. */
export async function sendJsonRequest(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Сервер отклонил запрос: HTTP ${response.status}`);
  }

  return response.json();
}
