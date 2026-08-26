/**
 * Customer Menu Page JavaScript
 */

let allFoodItems = [];
let currentCategory = 'All';

document.addEventListener('DOMContentLoaded', () => {
  initCategoryFilters();
  initSearch();
  loadMenu();
});

function initCategoryFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.getAttribute('data-category');
      filterAndRenderFoods();
    });
  });
}

function initSearch() {
  const searchInput = document.getElementById('foodSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      filterAndRenderFoods();
    });
  }
}

async function loadMenu() {
  const container = document.getElementById('foodGrid');
  if (!container) return;

  container.innerHTML = `
    <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
      <p>Loading fresh delicious menu...</p>
    </div>
  `;

  try {
    allFoodItems = await CustomerAPI.getFoods();
    filterAndRenderFoods();
  } catch (error) {
    console.error('Error loading menu:', error);
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
        <div class="alert alert-danger" style="display: inline-block;">
          Failed to load menu items. Please ensure the backend server is running.
        </div>
      </div>
    `;
  }
}

function filterAndRenderFoods() {
  const container = document.getElementById('foodGrid');
  if (!container) return;

  const searchInput = document.getElementById('foodSearchInput');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

  let filtered = allFoodItems;

  if (currentCategory && currentCategory !== 'All') {
    filtered = filtered.filter(f => f.category && f.category.toLowerCase() === currentCategory.toLowerCase());
  }

  if (query) {
    filtered = filtered.filter(f => 
      (f.name && f.name.toLowerCase().includes(query)) ||
      (f.description && f.description.toLowerCase().includes(query)) ||
      (f.category && f.category.toLowerCase().includes(query))
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: var(--text-muted);">
        <p style="font-size: 1.1rem; margin-bottom: 8px;">No dishes found matching your selection.</p>
        <p style="font-size: 0.9rem;">Try selecting a different category or search term.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(food => createFoodCard(food)).join('');

  // Attach Add to Cart event listeners
  container.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const foodId = parseInt(e.currentTarget.getAttribute('data-food-id'));
      const food = allFoodItems.find(f => f.id === foodId);
      if (food) {
        CartService.addToCart(food);
      }
    });
  });
}

function createFoodCard(food) {
  const isAvailable = food.available !== false;
  const placeholderImg = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80';
  const imgUrl = food.imageUrl || placeholderImg;

  return `
    <div class="food-card">
      <div class="food-card-img-wrapper">
        <img class="food-card-img" src="${imgUrl}" alt="${escapeHtml(food.name)}" onerror="this.src='${placeholderImg}'">
        <span class="badge food-category-badge">${escapeHtml(food.category || 'General')}</span>
        <span class="badge food-status-badge ${isAvailable ? 'badge-available' : 'badge-unavailable'}">
          ${isAvailable ? 'Available' : 'Sold Out'}
        </span>
      </div>
      <div class="food-card-body">
        <h3 class="food-card-title">${escapeHtml(food.name)}</h3>
        <p class="food-card-desc">${escapeHtml(food.description || 'Delightfully prepared with premium ingredients.')}</p>
        <div class="food-card-footer">
          <div class="food-price">₹${Number(food.price).toFixed(0)}</div>
          <button 
            class="btn btn-primary btn-sm btn-add-cart" 
            data-food-id="${food.id}"
            ${!isAvailable ? 'disabled' : ''}
          >
            ${isAvailable ? '+ Add to Cart' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
