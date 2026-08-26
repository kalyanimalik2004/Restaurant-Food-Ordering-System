/**
 * Admin Order Management Controller
 */

let allOrders = [];
let currentFilter = 'ALL';

document.addEventListener('DOMContentLoaded', () => {
  AuthService.requireAuth();

  const logoutBtn = document.getElementById('btnLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      AuthService.logout();
    });
  }

  initStatusFilter();
  loadOrders();
});

function initStatusFilter() {
  const filterSelect = document.getElementById('orderStatusFilter');
  if (filterSelect) {
    filterSelect.addEventListener('change', () => {
      currentFilter = filterSelect.value;
      filterAndRenderOrders();
    });
  }
}

async function loadOrders() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px;">
        Loading customer orders...
      </td>
    </tr>
  `;

  try {
    allOrders = await AdminAPI.getOrders();
    filterAndRenderOrders();
  } catch (error) {
    console.error('Error fetching orders:', error);
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--danger); padding: 30px;">
          Failed to load orders from backend server.
        </td>
      </tr>
    `;
  }
}

function filterAndRenderOrders() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;

  let filtered = allOrders;
  if (currentFilter !== 'ALL') {
    filtered = filtered.filter(o => o.status === currentFilter);
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px;">
          No orders found matching the selected status.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(order => {
    const formattedDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) : '-';

    return `
      <tr>
        <td style="font-weight: 700;">#${order.id}</td>
        <td style="font-weight: 600;">${escapeHtml(order.customerName)}</td>
        <td>${escapeHtml(order.phone)}</td>
        <td style="font-weight: 700;">₹${Number(order.totalAmount).toFixed(0)}</td>
        <td><span class="badge-status status-${order.status}">${order.status.replace(/_/g, ' ')}</span></td>
        <td style="color: var(--text-muted); font-size: 0.85rem;">${formattedDate}</td>
        <td>
          <a href="order-details.html?orderId=${order.id}" class="btn btn-secondary btn-sm">
            View &amp; Manage →
          </a>
        </td>
      </tr>
    `;
  }).join('');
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
