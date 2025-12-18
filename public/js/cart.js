// Shopping Cart JavaScript

class ShoppingCart {
  constructor() {
    this.items = this.loadCart();
    this.updateCartCount();
  }

  // Load cart from localStorage
  loadCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  }

  // Save cart to localStorage
  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.items));
    this.updateCartCount();
  }

  // Add item to cart
  addItem(product) {
    const existingItem = this.items.find(item => item._id === product._id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push({
        _id: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: 1
      });
    }
    
    this.saveCart();
    this.showNotification('Product added to cart!', 'success');
  }

  // Remove item from cart
  removeItem(productId) {
    this.items = this.items.filter(item => item._id !== productId);
    this.saveCart();
    this.showNotification('Product removed from cart', 'info');
  }

  // Update item quantity
  updateQuantity(productId, quantity) {
    const item = this.items.find(item => item._id === productId);
    if (item) {
      if (quantity <= 0) {
        this.removeItem(productId);
      } else {
        item.quantity = quantity;
        this.saveCart();
      }
    }
  }

  // Get cart items
  getItems() {
    return this.items;
  }

  // Get cart total
  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  // Get cart count
  getCount() {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }

  // Clear cart
  clearCart() {
    this.items = [];
    this.saveCart();
    this.showNotification('Cart cleared', 'info');
  }

  // Update cart count badge
  updateCartCount() {
    const cartBadge = document.getElementById('cart-count');
    const cartBadgeMobile = document.getElementById('cart-count-mobile');
    const count = this.getCount();
    
    if (cartBadge) {
      cartBadge.textContent = count;
      cartBadge.style.display = count > 0 ? 'inline-block' : 'none';
    }
    
    if (cartBadgeMobile) {
      cartBadgeMobile.textContent = count;
    }
  }

  // Show notification
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 bg-white shadow-lg rounded-lg p-4 z-50 animate-fade-in border-l-4 ${
      type === 'success' ? 'border-green-500' : 
      type === 'error' ? 'border-red-500' : 
      'border-blue-500'
    }`;
    
    notification.innerHTML = `
      <div class="flex items-center gap-3">
        <i class="fas fa-${
          type === 'success' ? 'check-circle text-green-500' : 
          type === 'error' ? 'times-circle text-red-500' : 
          'info-circle text-blue-500'
        } text-xl"></i>
        <span class="text-gray-800">${message}</span>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'fadeOut 0.3s ease-out';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// Initialize cart
const cart = new ShoppingCart();

// Add to cart function (global)
function addToCart(product) {
  cart.addItem(product);
}

// Export for use in other scripts
window.shoppingCart = cart;

