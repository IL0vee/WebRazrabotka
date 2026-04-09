// app.js - полная логика корзины, фильтрация, заказы, демо-личный кабинет

// ---------- ТОВАРЫ ----------
const products = [
  { id: 1, name: "Автомат АК-47", category: "weapon", price: 12000, isNew: false, isSale: false },
  { id: 2, name: "Маска защитная", category: "equipment", price: 1500, isNew: false, isSale: false },
  { id: 3, name: "Камуфляжный костюм", category: "equipment", price: 4500, isNew: false, isSale: false },
  { id: 4, name: "Запасной магазин", category: "accessories", price: 900, isNew: false, isSale: false },
  { id: 5, name: "Снайперская винтовка", category: "weapon", price: 25000, isNew: true, isSale: false },
  { id: 6, name: "Тактические перчатки", category: "equipment", price: 1800, isNew: false, isSale: true },
  { id: 7, name: "Красная точка (прицел)", category: "accessories", price: 6700, isNew: true, isSale: false },
  { id: 8, name: "Пистолет-пулемёт MP5", category: "weapon", price: 18900, isNew: false, isSale: false },
  { id: 9, name: "Разгрузочный жилет", category: "equipment", price: 5300, isNew: false, isSale: true },
  { id: 10, name: "Аккумулятор и зарядка", category: "parts", price: 2450, isNew: false, isSale: false }
];

// Корзина (localStorage)
let cart = [];

// История заказов (для демо)
let ordersHistory = [];

// Избранное (демо)
let favorites = [];

// DOM элементы
const productListEl = document.getElementById('product-list');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalSpan = document.getElementById('cart-total');
const cartCountSpan = document.getElementById('cart-count');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('categoryFilter');
const clearCartBtn = document.getElementById('clear-cart');
const checkoutBtn = document.getElementById('checkout');
const modal = document.getElementById('order-modal');
const closeModal = document.querySelector('.close-modal');
const orderForm = document.getElementById('order-form');
const fakeLoginBtn = document.getElementById('fake-login');
const demoProfileDiv = document.getElementById('demo-profile');
const ordersListUl = document.getElementById('orders-list');
const favoritesListUl = document.getElementById('favorites-list');

// Сохранить корзину в localStorage
function saveCart() {
  localStorage.setItem('strikeCart', JSON.stringify(cart));
}

// Загрузить корзину
function loadCart() {
  const saved = localStorage.getItem('strikeCart');
  if (saved) {
    cart = JSON.parse(saved);
  } else {
    cart = [];
  }
  renderCart();
  updateCartCounter();
}

// Обновить счетчик в навигации
function updateCartCounter() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCountSpan.innerText = totalItems;
}

// Добавить в корзину
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart();
  renderCart();
  updateCartCounter();
  showNotification(`✅ ${product.name} добавлен в корзину`);
}

// Удалить из корзины
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  renderCart();
  updateCartCounter();
}

// Изменить количество
function changeQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      saveCart();
      renderCart();
      updateCartCounter();
    }
  }
}

// Очистить корзину
function clearCart() {
  if (confirm('Очистить всю корзину?')) {
    cart = [];
    saveCart();
    renderCart();
    updateCartCounter();
  }
}

// Рендер корзины
function renderCart() {
  if (!cartItemsContainer) return;
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="empty-cart-message">🧾 Корзина пуста. Добавьте товары из каталога!</p>';
    cartTotalSpan.innerText = '0';
    return;
  }
  let total = 0;
  let html = '';
  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    html += `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${item.name}</strong><br>
          ${item.price} ₽ × ${item.quantity} = ${itemTotal} ₽
        </div>
        <div class="cart-item-actions">
          <button onclick="changeQuantity(${item.id}, -1)">-</button>
          <span>${item.quantity}</span>
          <button onclick="changeQuantity(${item.id}, 1)">+</button>
          <button onclick="removeFromCart(${item.id})">🗑️</button>
        </div>
      </div>
    `;
  });
  cartItemsContainer.innerHTML = html;
  cartTotalSpan.innerText = total;
}

// Рендер каталога с фильтрацией
function renderCatalog() {
  const searchTerm = searchInput.value.toLowerCase();
  const category = categorySelect.value;
  let filtered = products.filter(product => {
    const matchSearch = product.name.toLowerCase().includes(searchTerm);
    let matchCategory = false;
    if (category === 'all') matchCategory = true;
    else if (category === 'new') matchCategory = product.isNew === true || product.isSale === true;
    else matchCategory = product.category === category;
    return matchSearch && matchCategory;
  });

  if (filtered.length === 0) {
    productListEl.innerHTML = '<p>Товары не найдены. Измените фильтр.</p>';
    return;
  }

  let html = '';
  filtered.forEach(prod => {
    let badge = '';
    if (prod.isNew) badge = '<span class="category-badge" style="background:#d9a13b;">🔥 Новинка</span>';
    else if (prod.isSale) badge = '<span class="category-badge" style="background:#b5673a;">🎯 Акция</span>';
    else badge = `<span class="category-badge">${getCategoryName(prod.category)}</span>`;
    
    html += `
      <div class="product">
        <div>
          ${badge}
          <h3>${prod.name}</h3>
          <div class="price">${prod.price} ₽</div>
        </div>
        <button onclick="addToCart(${prod.id})">🛒 В корзину</button>
      </div>
    `;
  });
  productListEl.innerHTML = html;
}

function getCategoryName(cat) {
  const map = { weapon: 'Оружие', equipment: 'Экипировка', accessories: 'Аксессуары', parts: 'Запчасти' };
  return map[cat] || cat;
}

// Оформление заказа
function openOrderModal() {
  if (cart.length === 0) {
    alert('Корзина пуста, нельзя оформить заказ');
    return;
  }
  modal.style.display = 'flex';
}

function closeOrderModal() {
  modal.style.display = 'none';
}

function submitOrder(event) {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const address = document.getElementById('address').value.trim();
  if (!name || !phone || !address) {
    alert('Заполните все поля!');
    return;
  }
  const order = {
    id: Date.now(),
    date: new Date().toLocaleString(),
    items: [...cart],
    total: cart.reduce((sum,i)=> sum + i.price * i.quantity, 0),
    customer: { name, phone, address }
  };
  ordersHistory.unshift(order);
  updateOrdersList();
  cart = [];
  saveCart();
  renderCart();
  updateCartCounter();
  closeOrderModal();
  alert(`✅ Заказ №${order.id} оформлен! Спасибо за покупку.`);
  document.getElementById('order-form').reset();
}

function updateOrdersList() {
  if (ordersHistory.length === 0) {
    ordersListUl.innerHTML = '<li>У вас пока нет заказов.</li>';
    return;
  }
  let html = '';
  ordersHistory.slice(0, 5).forEach(order => {
    html += `<li><strong>${order.date}</strong> — ${order.items.length} товаров на сумму ${order.total} ₽</li>`;
  });
  ordersListUl.innerHTML = html;
}

// Избранное (демо)
function updateFavoritesList() {
  if (favorites.length === 0) {
    favoritesListUl.innerHTML = '<li>Нет избранных товаров.</li>';
    return;
  }
  let html = '';
  favorites.forEach(favId => {
    const prod = products.find(p => p.id === favId);
    if (prod) html += `<li>⭐ ${prod.name}</li>`;
  });
  favoritesListUl.innerHTML = html;
}

// Демо-логин
function fakeLogin() {
  demoProfileDiv.classList.toggle('hidden');
  if (!demoProfileDiv.classList.contains('hidden')) {
    fakeLoginBtn.innerText = 'Выйти';
    // добавим демо-избранное пару штук
    if (favorites.length === 0) {
      favorites = [1, 5];
      updateFavoritesList();
    }
  } else {
    fakeLoginBtn.innerText = 'Войти (демо-режим)';
  }
}

function showNotification(msg) {
  // простая имитация
  const notif = document.createElement('div');
  notif.style.position = 'fixed';
  notif.style.bottom = '20px';
  notif.style.right = '20px';
  notif.style.backgroundColor = '#2e6b2f';
  notif.style.color = 'white';
  notif.style.padding = '0.8rem 1.2rem';
  notif.style.borderRadius = '40px';
  notif.style.zIndex = '2000';
  notif.innerText = msg;
  document.body.appendChild(notif);
  setTimeout(() => notif.remove(), 2000);
}

// События
searchInput.addEventListener('input', renderCatalog);
categorySelect.addEventListener('change', renderCatalog);
clearCartBtn.addEventListener('click', clearCart);
checkoutBtn.addEventListener('click', openOrderModal);
closeModal.addEventListener('click', closeOrderModal);
window.addEventListener('click', (e) => { if (e.target === modal) closeOrderModal(); });
orderForm.addEventListener('submit', submitOrder);
if (fakeLoginBtn) fakeLoginBtn.addEventListener('click', fakeLogin);

// Экспорт в глобальный скоуп для onclick
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeQuantity = changeQuantity;

// Инициализация
loadCart();
renderCatalog();
updateOrdersList();
updateFavoritesList();