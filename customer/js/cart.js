/**
 * Customer Shopping Cart Service
 * Manages cart state in localStorage and updates navigation badges
 */

const CART_STORAGE_KEY = 'restaurant_customer_cart';
const DELIVERY_FEE = 40;

const CartService = {
  /**
   * Get all items currently in cart
   * Item format: { foodId, name, price, imageUrl, category, quantity }
   */
  getCart() {
    try {
      const data = localStorage.getItem(CART_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading cart from localStorage', e);
      return [];
    }
  },

  /**
   * Save items to cart
   */
  saveCart(cart) {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      this.updateCartBadge();
    } catch (e) {
      console.error('Error saving cart to localStorage', e);
    }
  },

  /**
   * Add food item to cart
   */
  addToCart(food, quantity = 1) {
    if (!food || !food.id) return;
    if (food.available === false) {
      this.showToast(`Sorry, ${food.name} is currently unavailable.`);
      return;
    }

    const cart = this.getCart();
    const existingIndex = cart.findIndex(item => item.foodId === food.id);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        foodId: food.id,
        name: food.name,
        price: food.price,
        imageUrl: food.imageUrl,
        category: food.category,
        quantity: quantity
      });
    }

    this.saveCart(cart);
    this.showToast(`Added ${food.name} to cart!`);
  },

  /**
   * Update item quantity directly or by delta
   */
  updateQuantity(foodId, newQuantity) {
    let cart = this.getCart();
    if (newQuantity <= 0) {
      cart = cart.filter(item => item.foodId !== foodId);
    } else {
      const item = cart.find(item => item.foodId === foodId);
      if (item) {
        item.quantity = newQuantity;
      }
    }
    this.saveCart(cart);
  },

  /**
   * Remove item from cart
   */
  removeFromCart(foodId) {
    let cart = this.getCart();
    cart = cart.filter(item => item.foodId !== foodId);
    this.saveCart(cart);
    this.showToast('Item removed from cart');
  },

  /**
   * Clear all items in cart
   */
  clearCart() {
    localStorage.removeItem(CART_STORAGE_KEY);
    this.updateCartBadge();
  },

  /**
   * Get total number of individual items in cart
   */
  getCartCount() {
    const cart = this.getCart();
    return cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
  },

  /**
   * Calculate subtotal of all items
   */
  calculateSubtotal() {
    const cart = this.getCart();
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  /**
   * Get delivery fee
   */
  getDeliveryFee() {
    const cart = this.getCart();
    return cart.length > 0 ? DELIVERY_FEE : 0;
  },

  /**
   * Calculate final total
   */
  calculateTotal() {
    const subtotal = this.calculateSubtotal();
    const fee = this.getDeliveryFee();
    return subtotal + fee;
  },

  /**
   * Updates all .cart-badge or .cart-count elements on the current page
   */
  updateCartBadge() {
    const count = this.getCartCount();
    const badges = document.querySelectorAll('.cart-badge, #cartCount');
    badges.forEach(badge => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'inline-block' : 'none';
    });
  },

  /**
   * Quick non-intrusive toast popup
   */
  showToast(message) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'app-toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.display = 'flex';

    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.style.display = 'none';
    }, 2500);
  }
};

// Initialize badge on script load
document.addEventListener('DOMContentLoaded', () => {
  CartService.updateCartBadge();
});
