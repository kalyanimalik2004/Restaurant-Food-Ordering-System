/**
 * Admin Dashboard Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  AuthService.requireAuth();

  const logoutBtn = document.getElementById('btnLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      AuthService.logout();
    });
  }

  loadDashboard();
});

async function loadDashboard() {
  try {
    // 1. Fetch Stats
    const stats = await AdminAPI.getStats();
    document.getElementById('statTotalOrders').textContent = stats.totalOrders || 0;
    document.getElementById('statPendingOrders').textContent = stats.pendingOrders || 0;
    document.getElementById('statCompletedOrders').textContent = stats.completedOrders || 0;
    document.getElementById('statTotalFoods').textContent = stats.totalFoodItems || 0;

    // 2. Fetch Recent Orders
    const orders = await AdminAPI.getOrders();
    renderRecentOrders(orders.slice(0, 6));

  } catch (error) {
    console.error('Error loading dashboard metrics:', error);
  }
}

function renderRecentOrders(orders) {
  const tbody = document.getElementById('recentOrdersTableBody');
  if (!tbody) return;

  if (!orders || orders.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 30px;">
          No customer orders placed yet.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = orders.map(order => {
    const formattedDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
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
            View Details →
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
