/**
 * Customer Checkout Page JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  renderCheckoutSummary();
  initCheckoutForm();
});

function renderCheckoutSummary() {
  const itemsContainer = document.getElementById('checkoutItemsList');
  const subtotalEl = document.getElementById('checkoutSubtotal');
  const deliveryFeeEl = document.getElementById('checkoutDeliveryFee');
  const grandTotalEl = document.getElementById('checkoutGrandTotal');
  const formSection = document.getElementById('checkoutFormSection');
  const emptySection = document.getElementById('checkoutEmptySection');

  const cart = CartService.getCart();

  if (!cart || cart.length === 0) {
    if (formSection) formSection.style.display = 'none';
    if (emptySection) emptySection.style.display = 'block';
    return;
  }

  if (formSection) formSection.style.display = 'grid';
  if (emptySection) emptySection.style.display = 'none';

  const subtotal = CartService.calculateSubtotal();
  const deliveryFee = CartService.getDeliveryFee();
  const grandTotal = CartService.calculateTotal();

  if (itemsContainer) {
    itemsContainer.innerHTML = cart.map(item => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--border-light); font-size: 0.95rem;">
        <div>
          <span style="font-weight: 600;">${escapeHtml(item.name)}</span>
          <span style="color: var(--text-muted); margin-left: 6px;">× ${item.quantity}</span>
        </div>
        <div style="font-weight: 600;">₹${(item.price * item.quantity).toFixed(0)}</div>
      </div>
    `).join('');
  }

  if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toFixed(0)}`;
  if (deliveryFeeEl) deliveryFeeEl.textContent = `₹${deliveryFee.toFixed(0)}`;
  if (grandTotalEl) grandTotalEl.textContent = `₹${grandTotal.toFixed(0)}`;
}

function initCheckoutForm() {
  const form = document.getElementById('checkoutForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('customerName');
    const phoneInput = document.getElementById('customerPhone');
    const addressInput = document.getElementById('customerAddress');
    const submitBtn = document.getElementById('btnPlaceOrder');
    const errorAlert = document.getElementById('checkoutErrorAlert');

    if (errorAlert) {
      errorAlert.style.display = 'none';
      errorAlert.textContent = '';
    }

    const customerName = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const address = addressInput.value.trim();

    if (!customerName || !phone || !address) {
      showCheckoutError('Please fill in all required customer fields.');
      return;
    }

    const cart = CartService.getCart();
    if (cart.length === 0) {
      showCheckoutError('Your cart is empty. Please add food items to checkout.');
      return;
    }

    // Build order items payload (only foodId and quantity sent to backend)
    const items = cart.map(item => ({
      foodId: item.foodId,
      quantity: item.quantity
    }));

    const orderPayload = {
      customerName,
      phone,
      address,
      items
    };

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Placing Order...';

      const response = await CustomerAPI.createOrder(orderPayload);

      // Order placed successfully!
      CartService.clearCart();

      // Redirect to Order Success page
      window.location.href = `order-success.html?orderId=${response.id}`;
    } catch (error) {
      console.error('Order creation failed:', error);
      showCheckoutError(error.message || 'Failed to place your order. Please check item availability and try again.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Place Order';
    }
  });
}

function showCheckoutError(msg) {
  const errorAlert = document.getElementById('checkoutErrorAlert');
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
