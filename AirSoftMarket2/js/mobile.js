// mobile.js - полностью рабочая мобильная версия
const products = [
  { id: 1, name: "Автомат АК-47", category: "weapon", price: 12000, isNew: false, isSale: false, image: "ak47.jpg" },
  { id: 2, name: "Маска защитная", category: "equipment", price: 1500, isNew: false, isSale: false, image: "mask.jpg" },
  { id: 3, name: "Камуфляжный костюм", category: "equipment", price: 4500, isNew: false, isSale: false, image: "camo.jpg" },
  { id: 4, name: "Запасной магазин", category: "accessories", price: 900, isNew: false, isSale: false, image: "mag.jpg" },
  { id: 5, name: "Снайперская винтовка", category: "weapon", price: 25000, isNew: true, isSale: false, image: "sniper.jpg" },
  { id: 6, name: "Тактические перчатки", category: "equipment", price: 1800, isNew: false, isSale: true, image: "gloves.jpg" },
  { id: 7, name: "Красная точка (прицел)", category: "accessories", price: 6700, isNew: true, isSale: false, image: "sight.jpg" },
  { id: 8, name: "Пистолет-пулемёт MP5", category: "weapon", price: 18900, isNew: false, isSale: false, image: "mp5.jpg" },
  { id: 9, name: "Разгрузочный жилет", category: "equipment", price: 5300, isNew: false, isSale: true, image: "vest.jpg" },
  { id: 10, name: "Аккумулятор и зарядка", category: "parts", price: 2450, isNew: false, isSale: false, image: "battery.jpg" }
];

let cart = [];
let ordersHistory = [];
let isLoggedIn = false;

function saveCart() {
  localStorage.setItem('mobileCart', JSON.stringify(cart));
}

function loadCart() {
  const saved = localStorage.getItem('mobileCart');
  cart = saved ? JSON.parse(saved) : [];
  updateCartUI();
}

function updateCartUI() {
  const badge = document.getElementById('mobile-cart-badge');
  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  if (badge) badge.innerText = totalItems;
  renderCartList();
  updateCartTotal();
}

function updateCartTotal() {
  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalSpan = document.getElementById('mobile-cart-total');
  if (totalSpan) totalSpan.innerText = total;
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
  updateCartUI();
  showToast(`✅ ${product.name} добавлен`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
}

function changeQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      saveCart();
      updateCartUI();
    }
  }
}

function clearCart() {
  if (confirm('Очистить корзину?')) {
    cart = [];
    saveCart();
    updateCartUI();
    showToast('Корзина очищена');
  }
}

function renderCartList() {
  const container = document.getElementById('mobile-cart-items');
  const summary = document.getElementById('mobile-cart-summary');
  if (!container) return;
  
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart-mobile">
        <span>🛍️</span>
        <p>Корзина пуста</p>
        <button class="btn-primary" onclick="switchToTab('catalog')">В каталог</button>
      </div>
    `;
    if (summary) summary.style.display = 'none';
    return;
  }
  
  if (summary) summary.style.display = 'block';
  
  let html = '';
  cart.forEach(item => {
    html += `
      <div class="cart-item-mobile">
        <div class="cart-item-details">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">${item.price} ₽ × ${item.quantity}</div>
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
}

function renderCatalog(searchTerm = '', category = 'all') {
  const container = document.getElementById('mobile-catalog-list');
  if (!container) return;
  
  let filtered = products.filter(product => {
    const matchSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    let matchCategory = false;
    if (category === 'all') matchCategory = true;
    else if (category === 'new') matchCategory = product.isNew || product.isSale;
    else matchCategory = product.category === category;
    return matchSearch && matchCategory;
  });
  
  if (filtered.length === 0) {
    container.innerHTML = '<p style="text-align:center; padding:40px;">Товары не найдены</p>';
    return;
  }
  
  let html = '';
  filtered.forEach(prod => {
    html += `
      <div class="product-card">
        <img src="../images/${prod.image}" alt="${prod.name}" onerror="this.src='../images/placeholder.jpg'">
        <h4>${prod.name}</h4>
        <div class="product-price">${prod.price} ₽</div>
        <button onclick="addToCart(${prod.id})">В корзину</button>
      </div>
    `;
  });
  container.innerHTML = html;
}

function renderPopular() {
  const container = document.getElementById('mobile-popular');
  if (!container) return;
  
  let html = '';
  products.slice(0, 6).forEach(prod => {
    html += `
      <div class="product-card">
        <img src="../images/${prod.image}" alt="${prod.name}" onerror="this.src='../images/placeholder.jpg'">
        <h4>${prod.name}</h4>
        <div class="product-price">${prod.price} ₽</div>
        <button onclick="addToCart(${prod.id})">В корзину</button>
      </div>
    `;
  });
  container.innerHTML = html;
}

function switchToTab(tabId) {
  document.querySelectorAll('.mobile-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  const activeTab = document.getElementById(`${tabId}-tab`);
  if (activeTab) activeTab.classList.add('active');
  
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
    }
  });
  
  if (tabId === 'catalog') {
    const searchVal = document.getElementById('catalog-search')?.value || '';
    const activeCat = document.querySelector('.category-chip.active')?.getAttribute('data-cat') || 'all';
    renderCatalog(searchVal, activeCat);
  }
}

function filterByCategory(category) {
  document.querySelectorAll('.category-chip').forEach(chip => {
    chip.classList.remove('active');
    if (chip.getAttribute('data-cat') === category) {
      chip.classList.add('active');
    }
  });
  const searchVal = document.getElementById('mobile-search')?.value || '';
  renderCatalog(searchVal, category);
}

function showToast(msg) {
  const toast = document.createElement('div');
  toast.style.position = 'fixed';
  toast.style.bottom = '80px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';
  toast.style.backgroundColor = '#1e2a1e';
  toast.style.color = 'white';
  toast.style.padding = '10px 20px';
  toast.style.borderRadius = '40px';
  toast.style.fontSize = '14px';
  toast.style.zIndex = '300';
  toast.innerText = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

function showNewsModal() {
  document.getElementById('news-modal').classList.add('active');
}

function showContactsModal() {
  document.getElementById('contacts-modal').classList.add('active');
}

function showAboutModal() {
  document.getElementById('about-modal').classList.add('active');
}

function closeModals() {
  document.querySelectorAll('.mobile-modal').forEach(modal => {
    modal.classList.remove('active');
  });
}

function updateOrdersList() {
  const container = document.getElementById('mobile-orders-list');
  if (!container) return;
  
  if (ordersHistory.length === 0) {
    container.innerHTML = '<li>У вас пока нет заказов</li>';
    return;
  }
  let html = '';
  ordersHistory.slice(0, 5).forEach(order => {
    html += `<li><strong>${order.date}</strong> — ${order.items.length} товаров на ${order.total} ₽</li>`;
  });
  container.innerHTML = html;
}

function demoLogin() {
  isLoggedIn = !isLoggedIn;
  const profileContainer = document.getElementById('profile-container');
  const ordersSection = document.getElementById('mobile-orders');
  
  if (isLoggedIn) {
    profileContainer.innerHTML = `
      <div class="profile-avatar">👤</div>
      <div class="profile-info">
        <h3>Демо-пользователь</h3>
        <p>demo@strikeball.ru</p>
        <p>⭐ 150 бонусов</p>
        <button id="mobile-logout" class="btn-secondary">Выйти</button>
      </div>
    `;
    const logoutBtn = document.getElementById('mobile-logout');
    if (logoutBtn) logoutBtn.onclick = demoLogin;
    if (ordersSection) ordersSection.classList.remove('hidden');
    updateOrdersList();
    showToast('Добро пожаловать!');
  } else {
    location.reload();
  }
}

function submitOrder() {
  if (cart.length === 0) {
    showToast('Корзина пуста');
    return;
  }
  
  const order = {
    id: Date.now(),
    date: new Date().toLocaleString(),
    items: [...cart],
    total: cart.reduce((sum, i) => sum + i.price * i.quantity, 0)
  };
  ordersHistory.unshift(order);
  cart = [];
  saveCart();
  updateCartUI();
  updateOrdersList();
  showToast('✅ Заказ оформлен!');
  switchToTab('account');
}

// Обработчики событий
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  renderPopular();
  renderCatalog();
  
  // Поиск на главной
  const mainSearch = document.getElementById('mobile-search');
  if (mainSearch) {
    mainSearch.addEventListener('input', (e) => {
      const activeCat = document.querySelector('.category-chip.active')?.getAttribute('data-cat') || 'all';
      renderCatalog(e.target.value, activeCat);
    });
  }
  
  // Поиск в каталоге
  const catalogSearch = document.getElementById('catalog-search');
  if (catalogSearch) {
    catalogSearch.addEventListener('input', (e) => {
      const activeCat = document.querySelector('.category-chip.active')?.getAttribute('data-cat') || 'all';
      renderCatalog(e.target.value, activeCat);
    });
  }
  
  // Категории
  document.querySelectorAll('.category-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const cat = chip.getAttribute('data-cat');
      filterByCategory(cat);
    });
  });
  
  // Навигация
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      if (tabId) switchToTab(tabId);
    });
  });
  
  // Кнопки корзины
  const checkoutBtn = document.getElementById('mobile-checkout');
  if (checkoutBtn) checkoutBtn.addEventListener('click', submitOrder);
  
  const clearCartBtn = document.getElementById('mobile-clear-cart');
  if (clearCartBtn) clearCartBtn.addEventListener('click', clearCart);
  
  // Вход
  const loginBtn = document.getElementById('mobile-login');
  if (loginBtn) loginBtn.addEventListener('click', demoLogin);
  
  // Закрытие модальных окон по клику на фон
  document.querySelectorAll('.mobile-modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModals();
    });
  });
});

// Глобальные функции для onclick
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeQuantity = changeQuantity;
window.switchToTab = switchToTab;
window.filterByCategory = filterByCategory;
window.showNewsModal = showNewsModal;
window.showContactsModal = showContactsModal;
window.showAboutModal = showAboutModal;
window.closeModals = closeModals;
window.demoLogin = demoLogin;
window.submitOrder = submitOrder;
window.clearCart = clearCart;