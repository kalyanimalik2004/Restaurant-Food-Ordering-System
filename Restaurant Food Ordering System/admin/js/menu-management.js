/**
 * Admin Menu Management Controller
 */

let allFoodItems = [];
let editingFoodId = null;

document.addEventListener('DOMContentLoaded', () => {
  AuthService.requireAuth();

  const logoutBtn = document.getElementById('btnLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      AuthService.logout();
    });
  }

  initModalListeners();
  initFormListeners();
  loadMenuManagement();
});

async function loadMenuManagement() {
  const tbody = document.getElementById('menuTableBody');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px;">
        Loading menu catalog...
      </td>
    </tr>
  `;

  try {
    allFoodItems = await AdminAPI.getFoods();
    renderMenuTable(allFoodItems);
  } catch (error) {
    console.error('Error fetching menu items:', error);
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--danger); padding: 30px;">
          Failed to load food items from server.
        </td>
      </tr>
    `;
  }
}

function renderMenuTable(foods) {
  const tbody = document.getElementById('menuTableBody');
  if (!tbody) return;

  if (!foods || foods.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px;">
          No food items found. Click "+ Add New Food" to create one.
        </td>
      </tr>
    `;
    return;
  }

  const placeholderImg = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80';

  tbody.innerHTML = foods.map(item => `
    <tr>
      <td>
        <img class="table-img" src="${item.imageUrl || placeholderImg}" alt="${escapeHtml(item.name)}" onerror="this.src='${placeholderImg}'">
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(item.name)}</div>
        <div style="font-size: 0.8rem; color: var(--text-muted); max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
          ${escapeHtml(item.description || '-')}
        </div>
      </td>
      <td><span class="badge" style="background-color: var(--primary-light); color: var(--primary);">${escapeHtml(item.category)}</span></td>
      <td style="font-weight: 700;">₹${Number(item.price).toFixed(0)}</td>
      <td>
        <span class="badge ${item.available ? 'badge-available' : 'badge-unavailable'}">
          ${item.available ? 'Available' : 'Unavailable'}
        </span>
      </td>
      <td>
        <button class="btn btn-secondary btn-sm btn-toggle-avail" data-id="${item.id}" data-avail="${item.available}">
          ${item.available ? 'Mark Out of Stock' : 'Mark Available'}
        </button>
      </td>
      <td>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary btn-sm btn-edit-food" data-id="${item.id}">✏️ Edit</button>
          <button class="btn btn-danger btn-sm btn-delete-food" data-id="${item.id}" data-name="${escapeHtml(item.name)}">🗑️ Delete</button>
        </div>
      </td>
    </tr>
  `).join('');

  // Attach Action Listeners
  tbody.querySelectorAll('.btn-edit-food').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'));
      openEditModal(id);
    });
  });

  tbody.querySelectorAll('.btn-delete-food').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'));
      const name = btn.getAttribute('data-name');
      confirmDeleteFood(id, name);
    });
  });

  tbody.querySelectorAll('.btn-toggle-avail').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = parseInt(btn.getAttribute('data-id'));
      const currentAvail = btn.getAttribute('data-avail') === 'true';
      await toggleFoodAvailability(id, !currentAvail);
    });
  });
}

function initModalListeners() {
  const addBtn = document.getElementById('btnOpenAddModal');
  const modalOverlay = document.getElementById('foodModal');
  const closeBtns = document.querySelectorAll('.modal-close, .btn-modal-cancel');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      openAddModal();
    });
  }

  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (modalOverlay) modalOverlay.classList.remove('active');
    });
  });
}

function openAddModal() {
  editingFoodId = null;
  document.getElementById('modalTitle').textContent = 'Add New Food Item';
  document.getElementById('foodForm').reset();
  document.getElementById('foodAvailable').checked = true;
  document.getElementById('modalErrorAlert').style.display = 'none';
  document.getElementById('foodModal').classList.add('active');
}

function openEditModal(foodId) {
  const food = allFoodItems.find(f => f.id === foodId);
  if (!food) return;

  editingFoodId = foodId;
  document.getElementById('modalTitle').textContent = 'Edit Food Item';
  document.getElementById('foodName').value = food.name || '';
  document.getElementById('foodCategory').value = food.category || 'Pizza';
  document.getElementById('foodPrice').value = food.price || '';
  document.getElementById('foodImageUrl').value = food.imageUrl || '';
  document.getElementById('foodDescription').value = food.description || '';
  document.getElementById('foodAvailable').checked = food.available !== false;
  document.getElementById('modalErrorAlert').style.display = 'none';
  document.getElementById('foodModal').classList.add('active');
}

function initFormListeners() {
  const form = document.getElementById('foodForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('foodName').value.trim();
    const category = document.getElementById('foodCategory').value.trim();
    const price = parseFloat(document.getElementById('foodPrice').value);
    const imageUrl = document.getElementById('foodImageUrl').value.trim();
    const description = document.getElementById('foodDescription').value.trim();
    const available = document.getElementById('foodAvailable').checked;
    const errorAlert = document.getElementById('modalErrorAlert');

    if (!name || isNaN(price) || price <= 0 || !category) {
      errorAlert.textContent = 'Please provide valid Name, Category, and Price (> 0)';
      errorAlert.style.display = 'block';
      return;
    }

    const payload = {
      name,
      category,
      price,
      imageUrl,
      description,
      available
    };

    const submitBtn = document.getElementById('btnSaveFood');
    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';

      if (editingFoodId) {
        await AdminAPI.updateFood(editingFoodId, payload);
      } else {
        await AdminAPI.createFood(payload);
      }

      document.getElementById('foodModal').classList.remove('active');
      await loadMenuManagement();
    } catch (error) {
      console.error('Error saving food item:', error);
      errorAlert.textContent = error.message || 'Failed to save food item.';
      errorAlert.style.display = 'block';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Save Food Item';
    }
  });
}

async function toggleFoodAvailability(foodId, newStatus) {
  const food = allFoodItems.find(f => f.id === foodId);
  if (!food) return;

  try {
    await AdminAPI.updateFood(foodId, {
      name: food.name,
      category: food.category,
      price: food.price,
      imageUrl: food.imageUrl,
      description: food.description,
      available: newStatus
    });
    await loadMenuManagement();
  } catch (error) {
    console.error('Error toggling availability:', error);
    alert('Failed to update food availability');
  }
}

async function confirmDeleteFood(foodId, foodName) {
  if (confirm(`Are you sure you want to delete "${foodName}"? This action cannot be undone.`)) {
    try {
      await AdminAPI.deleteFood(foodId);
      await loadMenuManagement();
    } catch (error) {
      console.error('Error deleting food item:', error);
      alert(error.message || 'Failed to delete food item');
    }
  }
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
