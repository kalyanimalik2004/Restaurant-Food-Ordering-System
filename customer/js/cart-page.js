/**
 * Customer Cart Page Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();

  const clearBtn = document.getElementById('btnClearCart');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear your cart?')) {
        CartService.clearCart();
        renderCartPage();
      }
    });
  }
});

function renderCartPage() {
  const container = document.getElementById('cartItemsList');
  const emptyState = document.getElementById('cartEmptyState');
  const cartContent = document.getElementById('cartContentSection');
  const subtotalEl = document.getElementById('cartSubtotal');
  const deliveryFeeEl = document.getElementById('cartDeliveryFee');
  const grandTotalEl = document.getElementById('cartGrandTotal');

  const cart = CartService.getCart();

  if (!cart || cart.length === 0) {
    if (cartContent) cartContent.style.display = 'none';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }

  if (cartContent) cartContent.style.display = 'grid';
  if (emptyState) emptyState.style.display = 'none';

  const placeholderImg = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80';

  if (container) {
    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img class="cart-item-img" src="${item.imageUrl || placeholderImg}" alt="${escapeHtml(item.name)}" onerror="this.src='${placeholderImg}'">
        <div>
          <div class="cart-item-title">${escapeHtml(item.name)}</div>
          <div class="cart-item-price">₹${Number(item.price).toFixed(0)} each</div>
        </div>
        <div class="qty-control">
          <button class="qty-btn btn-qty-minus" data-food-id="${item.foodId}">-</button>
          <span class="qty-display">${item.quantity}</span>
          <button class="qty-btn btn-qty-plus" data-food-id="${item.foodId}">+</button>
        </div>
        <div class="cart-item-total">₹${(item.price * item.quantity).toFixed(0)}</div>
        <div>
          <button class="btn btn-danger btn-sm btn-remove-item" data-food-id="${item.foodId}" title="Remove item">✕</button>
        </div>
      </div>
    `).join('');

    // Attach listeners
    container.querySelectorAll('.btn-qty-minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const foodId = parseInt(btn.getAttribute('data-food-id'));
        const item = cart.find(i => i.foodId === foodId);
        if (item) {
          CartService.updateQuantity(foodId, item.quantity - 1);
          renderCartPage();
        }
      });
    });

    container.querySelectorAll('.btn-qty-plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const foodId = parseInt(btn.getAttribute('data-food-id'));
        const item = cart.find(i => i.foodId === foodId);
        if (item) {
          CartService.updateQuantity(foodId, item.quantity + 1);
          renderCartPage();
        }
      });
    });

    container.querySelectorAll('.btn-remove-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const foodId = parseInt(btn.getAttribute('data-food-id'));
        CartService.removeFromCart(foodId);
        renderCartPage();
      });
    });
  }

  const subtotal = CartService.calculateSubtotal();
  const deliveryFee = CartService.getDeliveryFee();
  const grandTotal = CartService.calculateTotal();

  if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toFixed(0)}`;
  if (deliveryFeeEl) deliveryFeeEl.textContent = `₹${deliveryFee.toFixed(0)}`;
  if (grandTotalEl) grandTotalEl.textContent = `₹${grandTotal.toFixed(0)}`;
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
