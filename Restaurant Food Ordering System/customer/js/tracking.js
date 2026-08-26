/**
 * Customer Order Tracking JavaScript
 */

const ORDER_STEPS = ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const orderIdFromUrl = urlParams.get('orderId');

  const trackingInput = document.getElementById('trackingOrderIdInput');
  const trackBtn = document.getElementById('btnTrackOrder');

  if (orderIdFromUrl) {
    if (trackingInput) trackingInput.value = orderIdFromUrl;
    fetchAndDisplayOrder(orderIdFromUrl);
  }

  if (trackBtn) {
    trackBtn.addEventListener('click', () => {
      const id = trackingInput ? trackingInput.value.trim().replace('#', '') : '';
      if (!id) {
        showTrackingError('Please enter an Order ID');
        return;
      }
      fetchAndDisplayOrder(id);
    });
  }

  if (trackingInput) {
    trackingInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        trackBtn.click();
      }
    });
  }
});

async function fetchAndDisplayOrder(orderId) {
  const errorAlert = document.getElementById('trackingErrorAlert');
  const detailsSection = document.getElementById('trackingDetailsSection');
  const emptyPrompt = document.getElementById('trackingEmptyPrompt');

  if (errorAlert) {
    errorAlert.style.display = 'none';
    errorAlert.textContent = '';
  }

  try {
    const order = await CustomerAPI.getOrder(orderId);

    if (emptyPrompt) emptyPrompt.style.display = 'none';
    if (detailsSection) detailsSection.style.display = 'block';

    renderOrderInfo(order);
    renderOrderTimeline(order.status);
    renderOrderItems(order);

  } catch (error) {
    console.error('Error fetching order tracking info:', error);
    if (detailsSection) detailsSection.style.display = 'none';
    showTrackingError(error.message || `Could not find Order #${orderId}. Please check the ID and try again.`);
  }
}

function renderOrderInfo(order) {
  const idEl = document.getElementById('trackOrderIdDisplay');
  const statusBadgeEl = document.getElementById('trackStatusBadge');
  const customerNameEl = document.getElementById('trackCustomerName');
  const phoneEl = document.getElementById('trackPhone');
  const addressEl = document.getElementById('trackAddress');
  const dateEl = document.getElementById('trackDate');

  if (idEl) idEl.textContent = `#${order.id}`;

  if (statusBadgeEl) {
    statusBadgeEl.textContent = formatStatusText(order.status);
    statusBadgeEl.className = `badge-status status-${order.status}`;
  }

  if (customerNameEl) customerNameEl.textContent = order.customerName || '-';
  if (phoneEl) phoneEl.textContent = order.phone || '-';
  if (addressEl) addressEl.textContent = order.address || '-';

  if (dateEl && order.createdAt) {
    const dt = new Date(order.createdAt);
    dateEl.textContent = dt.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }
}

function renderOrderTimeline(currentStatus) {
  const timelineEl = document.getElementById('trackTimeline');
  if (!timelineEl) return;

  if (currentStatus === 'CANCELLED') {
    timelineEl.innerHTML = `
      <div class="tracker-step cancelled" style="margin: 0 auto; width: 100%;">
        <div class="step-node">✕</div>
        <div class="step-label" style="font-size: 1rem; color: var(--danger); font-weight: 700;">Order Cancelled</div>
      </div>
    `;
    return;
  }

  const currentIndex = ORDER_STEPS.indexOf(currentStatus);

  timelineEl.innerHTML = ORDER_STEPS.map((step, idx) => {
    let stateClass = '';
    let iconContent = idx + 1;

    if (idx < currentIndex) {
      stateClass = 'completed';
      iconContent = '✓';
    } else if (idx === currentIndex) {
      stateClass = 'active';
      iconContent = '●';
    }

    return `
      <div class="tracker-step ${stateClass}">
        <div class="step-node">${iconContent}</div>
        <div class="step-label">${formatStatusText(step)}</div>
      </div>
    `;
  }).join('');
}

function renderOrderItems(order) {
  const itemsContainer = document.getElementById('trackItemsList');
  const subtotalEl = document.getElementById('trackSubtotal');
  const deliveryFeeEl = document.getElementById('trackDeliveryFee');
  const totalAmountEl = document.getElementById('trackTotalAmount');

  if (itemsContainer && order.items) {
    itemsContainer.innerHTML = order.items.map(item => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--border-light); font-size: 0.95rem;">
        <div>
          <span style="font-weight: 600;">${escapeHtml(item.foodName || 'Food Item')}</span>
          <span style="color: var(--text-muted); margin-left: 6px;">× ${item.quantity}</span>
        </div>
        <div style="font-weight: 600;">₹${Number(item.price * item.quantity).toFixed(0)}</div>
      </div>
    `).join('');
  }

  const subtotal = order.subtotal != null ? order.subtotal : (order.totalAmount - (order.deliveryFee || 40));
  const deliveryFee = order.deliveryFee != null ? order.deliveryFee : 40;

  if (subtotalEl) subtotalEl.textContent = `₹${Number(subtotal).toFixed(0)}`;
  if (deliveryFeeEl) deliveryFeeEl.textContent = `₹${Number(deliveryFee).toFixed(0)}`;
  if (totalAmountEl) totalAmountEl.textContent = `₹${Number(order.totalAmount).toFixed(0)}`;
}

function formatStatusText(status) {
  if (!status) return '';
  return status.replace(/_/g, ' ');
}

function showTrackingError(msg) {
  const errorAlert = document.getElementById('trackingErrorAlert');
  if (errorAlert) {
    errorAlert.textContent = msg;
    errorAlert.style.display = 'block';
  } else {
    alert(msg);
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
