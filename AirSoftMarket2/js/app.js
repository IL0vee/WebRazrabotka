// app.js - полностью рабочий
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

let cart = [];
let ordersHistory = [];
let favorites = [];

function saveCart() {
  localStorage.setItem('strikeCart', JSON.stringify(cart));
}

function loadCart() {
  const saved = localStorage.getItem('strikeCart');
  cart = saved ? JSON.parse(saved) : [];
  renderCart();
  updateCartCounter();
}

function updateCartCounter() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartCountSpan = document.getElementById('cart-count');
  if (cartCountSpan) cartCountSpan.innerText = totalItems;
}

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

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  renderCart();
  updateCartCounter();
}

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

function clearCart() {
  if (confirm('Очистить всю корзину?')) {
    cart = [];
    saveCart();
    renderCart();
    updateCartCounter();
  }
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const totalSpan = document.getElementById('cart-total');
  if (!container) return;
  
  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-cart-message">🧾 Корзина пуста. Добавьте товары из каталога!</p>';
    if (totalSpan) totalSpan.innerText = '0';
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
  container.innerHTML = html;
  if (totalSpan) totalSpan.innerText = total;
}

function renderCatalog() {
  const container = document.getElementById('product-list');
  if (!container) return;
  
  const searchTerm = document.getElementById('search')?.value.toLowerCase() || '';
  const category = document.getElementById('categoryFilter')?.value || 'all';
  
  let filtered = products.filter(product => {
    const matchSearch = product.name.toLowerCase().includes(searchTerm);
    let matchCategory = false;
    if (category === 'all') matchCategory = true;
    else if (category === 'new') matchCategory = product.isNew === true || product.isSale === true;
    else matchCategory = product.category === category;
    return matchSearch && matchCategory;
  });

  if (filtered.length === 0) {
    container.innerHTML = '<p>Товары не найдены. Измените фильтр.</p>';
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
  container.innerHTML = html;
}

function renderPopular() {
  const container = document.getElementById('popular-products');
  if (!container) return;
  
  const popular = products.slice(0, 4);
  let html = '';
  popular.forEach(prod => {
    html += `
      <div class="product">
        <div>
          <h3>${prod.name}</h3>
          <div class="price">${prod.price} ₽</div>
        </div>
        <button onclick="addToCart(${prod.id})">🛒 В корзину</button>
      </div>
    `;
  });
  container.innerHTML = html;
}

function getCategoryName(cat) {
  const map = { weapon: 'Оружие', equipment: 'Экипировка', accessories: 'Аксессуары', parts: 'Запчасти' };
  return map[cat] || cat;
}

function openOrderModal() {
  if (cart.length === 0) {
    alert('Корзина пуста, нельзя оформить заказ');
    return;
  }
  const modal = document.getElementById('order-modal');
  if (modal) modal.style.display = 'flex';
}

function closeOrderModal() {
  const modal = document.getElementById('order-modal');
  if (modal) modal.style.display = 'none';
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
    total: cart.reduce((sum, i) => sum + i.price * i.quantity, 0),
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
  switchToTab('account');
}

function updateOrdersList() {
  const container = document.getElementById('orders-list');
  if (!container) return;
  
  if (ordersHistory.length === 0) {
    container.innerHTML = '<li>У вас пока нет заказов.</li>';
    return;
  }
  let html = '';
  ordersHistory.slice(0, 5).forEach(order => {
    html += `<li><strong>${order.date}</strong> — ${order.items.length} товаров на сумму ${order.total} ₽</li>`;
  });
  container.innerHTML = html;
}

function updateFavoritesList() {
  const container = document.getElementById('favorites-list');
  if (!container) return;
  
  if (favorites.length === 0) {
    container.innerHTML = '<li>Нет избранных товаров.</li>';
    return;
  }
  let html = '';
  favorites.forEach(favId => {
    const prod = products.find(p => p.id === favId);
    if (prod) html += `<li>⭐ ${prod.name}</li>`;
  });
  container.innerHTML = html;
}

function fakeLogin() {
  const demoProfile = document.getElementById('demo-profile');
  const btn = document.getElementById('fake-login');
  if (!demoProfile || !btn) return;
  
  demoProfile.classList.toggle('hidden');
  if (!demoProfile.classList.contains('hidden')) {
    btn.innerText = 'Выйти';
    if (favorites.length === 0) {
      favorites = [1, 5];
      updateFavoritesList();
    }
  } else {
    btn.innerText = 'Войти (демо-режим)';
  }
}

function showNotification(msg) {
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

function switchToTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  
  const activeTab = document.getElementById(`${tabId}-tab`);
  if (activeTab) activeTab.classList.add('active');
  
  document.querySelectorAll('.tab-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-tab') === tabId) {
      link.classList.add('active');
    }
  });
  
  if (tabId === 'catalog') renderCatalog();
  if (tabId === 'cart') renderCart();
  
  localStorage.setItem('currentTab', tabId);
}

document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  renderCatalog();
  renderPopular();
  updateOrdersList();
  updateFavoritesList();
  
  document.querySelectorAll('.tab-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = link.getAttribute('data-tab');
      if (tabId) switchToTab(tabId);
    });
  });
  
  const clearBtn = document.getElementById('clear-cart');
  if (clearBtn) clearBtn.addEventListener('click', clearCart);
  
  const checkoutBtn = document.getElementById('checkout');
  if (checkoutBtn) checkoutBtn.addEventListener('click', openOrderModal);
  
  const closeModalBtn = document.querySelector('.close-modal');
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeOrderModal);
  
  const orderForm = document.getElementById('order-form');
  if (orderForm) orderForm.addEventListener('submit', submitOrder);
  
  const fakeLoginBtn = document.getElementById('fake-login');
  if (fakeLoginBtn) fakeLoginBtn.addEventListener('click', fakeLogin);
  
  const searchInput = document.getElementById('search');
  if (searchInput) searchInput.addEventListener('input', renderCatalog);
  
  const categoryFilter = document.getElementById('categoryFilter');
  if (categoryFilter) categoryFilter.addEventListener('change', renderCatalog);
  
  window.addEventListener('click', (e) => {
    const modal = document.getElementById('order-modal');
    if (e.target === modal) closeOrderModal();
  });
  
  const savedTab = localStorage.getItem('currentTab');
  if (savedTab && savedTab !== 'home') switchToTab(savedTab);
});

window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeQuantity = changeQuantity;
window.switchToTab = switchToTab;