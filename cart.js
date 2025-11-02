import { CONSTANTS } from '../config/constants.js';
import { Utils } from './utils.js';
import { auth } from './auth.js';

/**
 * Shopping Cart Module
 */
export class Cart {
    constructor() {
        this.items = this.getCartFromStorage();
        this.init();
    }

    /**
     * Initialize cart module
     */
    init() {
        this.updateCartUI();
        this.setupEventListeners();
    }

    /**
     * Get cart from localStorage
     */
    getCartFromStorage() {
        const cartData = localStorage.getItem(CONSTANTS.STORAGE_KEYS.CART);
        return cartData ? JSON.parse(cartData) : [];
    }

    /**
     * Save cart to localStorage
     */
    saveCartToStorage() {
        localStorage.setItem(CONSTANTS.STORAGE_KEYS.CART, JSON.stringify(this.items));
        this.updateCartUI();
    }

    /**
     * Add item to cart
     */
    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);

        if (existingItem) {
            // Update quantity if item already exists
            if (existingItem.quantity + quantity <= CONSTANTS.CART.MAX_QUANTITY) {
                existingItem.quantity += quantity;
            } else {
                Utils.showNotification(`Maximum quantity of ${CONSTANTS.CART.MAX_QUANTITY} reached for this item.`, 'warning');
                return false;
            }
        } else {
            // Add new item to cart
            this.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                originalPrice: product.originalPrice,
                image: product.images[0],
                quantity: quantity,
                category: product.category,
                brand: product.brand,
                stock: product.stock
            });
        }

        this.saveCartToStorage();
        Utils.showNotification(CONSTANTS.MESSAGES.ADD_TO_CART_SUCCESS, 'success');
        
        // Dispatch cart updated event
        window.dispatchEvent(new CustomEvent('cartUpdated', {
            detail: { cart: this.items }
        }));

        return true;
    }

    /**
     * Remove item from cart
     */
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCartToStorage();
        Utils.showNotification(CONSTANTS.MESSAGES.REMOVE_FROM_CART, 'info');
        
        window.dispatchEvent(new CustomEvent('cartUpdated', {
            detail: { cart: this.items }
        }));
    }

    /**
     * Update item quantity
     */
    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else if (quantity <= CONSTANTS.CART.MAX_QUANTITY) {
                item.quantity = quantity;
                this.saveCartToStorage();
            } else {
                Utils.showNotification(`Maximum quantity is ${CONSTANTS.CART.MAX_QUANTITY}.`, 'warning');
            }
        }

        window.dispatchEvent(new CustomEvent('cartUpdated', {
            detail: { cart: this.items }
        }));
    }

    /**
     * Clear entire cart
     */
    clearCart() {
        this.items = [];
        this.saveCartToStorage();
        Utils.showNotification('Cart cleared.', 'info');
        
        window.dispatchEvent(new CustomEvent('cartUpdated', {
            detail: { cart: this.items }
        }));
    }

    /**
     * Get cart item count
     */
    getItemCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    /**
     * Get cart total price
     */
    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    /**
     * Get cart subtotal (before tax and shipping)
     */
    getSubtotal() {
        return this.getTotalPrice();
    }

    /**
     * Calculate tax amount
     */
    getTaxAmount() {
        return this.getSubtotal() * CONSTANTS.CART.TAX_RATE;
    }

    /**
     * Calculate shipping cost
     */
    getShippingCost() {
        return this.getSubtotal() >= CONSTANTS.CART.SHIPPING_THRESHOLD ? 0 : 9.99;
    }

    /**
     * Get final total including tax and shipping
     */
    getFinalTotal() {
        return this.getSubtotal() + this.getTaxAmount() + this.getShippingCost();
    }

    /**
     * Check if cart is empty
     */
    isEmpty() {
        return this.items.length === 0;
    }

    /**
     * Get cart summary for checkout
     */
    getCartSummary() {
        return {
            items: this.items,
            itemCount: this.getItemCount(),
            subtotal: this.getSubtotal(),
            tax: this.getTaxAmount(),
            shipping: this.getShippingCost(),
            total: this.getFinalTotal(),
            freeShippingThreshold: CONSTANTS.CART.SHIPPING_THRESHOLD,
            freeShippingEligible: this.getSubtotal() >= CONSTANTS.CART.SHIPPING_THRESHOLD
        };
    }

    /**
     * Process checkout
     */
    async processCheckout(checkoutData) {
        try {
            if (this.isEmpty()) {
                throw new Error(CONSTANTS.MESSAGES.CART_EMPTY);
            }

            // Create order object
            const order = {
                id: Utils.generateId(),
                items: this.items,
                summary: this.getCartSummary(),
                customerInfo: checkoutData,
                status: 'confirmed',
                orderDate: new Date().toISOString(),
                estimatedDelivery: this.getEstimatedDeliveryDate()
            };

            // Add order to user's history if logged in
            if (auth.isLoggedIn()) {
                auth.addOrder(order);
            }

            // Clear cart after successful checkout
            this.clearCart();

            Utils.showNotification(CONSTANTS.MESSAGES.ORDER_SUCCESS, 'success');
            
            // Redirect to order confirmation
            setTimeout(() => {
                window.location.href = `order-confirmation.html?orderId=${order.id}`;
            }, 2000);

            return order;

        } catch (error) {
            Utils.showNotification(error.message, 'error');
            throw error;
        }
    }

    /**
     * Get estimated delivery date (7-10 business days)
     */
    getEstimatedDeliveryDate() {
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + 7 + Math.floor(Math.random() * 4));
        return deliveryDate.toISOString().split('T')[0];
    }

    /**
     * Update cart UI throughout the application
     */
    updateCartUI() {
        // Update cart count in header
        const cartCountElements = document.querySelectorAll('.cart-count, [data-cart-count]');
        const cartCount = this.getItemCount();
        
        cartCountElements.forEach(element => {
            element.textContent = cartCount;
            element.style.display = cartCount > 0 ? 'flex' : 'none';
        });

        // Update cart total in various elements
        const cartTotalElements = document.querySelectorAll('[data-cart-total]');
        const cartTotal = this.getTotalPrice();
        
        cartTotalElements.forEach(element => {
            element.textContent = Utils.formatCurrency(cartTotal);
        });

        // Update cart page if we're on it
        if (document.querySelector('.cart-page')) {
            this.renderCartPage();
        }

        // Update checkout page if we're on it
        if (document.querySelector('.checkout-page')) {
            this.renderCheckoutSummary();
        }
    }

    /**
     * Render cart page
     */
    renderCartPage() {
        const cartContainer = document.querySelector('.cart-items');
        const cartSummary = document.querySelector('.cart-summary');
        
        if (!cartContainer) return;

        if (this.isEmpty()) {
            cartContainer.innerHTML = `
                <div class="empty-cart">
                    <div class="empty-cart-icon">🛒</div>
                    <h3>${CONSTANTS.MESSAGES.CART_EMPTY}</h3>
                    <p>Browse our products and add items to your cart.</p>
                    <a href="products.html" class="cta-button">Start Shopping</a>
                </div>
            `;
            if (cartSummary) cartSummary.style.display = 'none';
            return;
        }

        // Render cart items
        cartContainer.innerHTML = this.items.map(item => `
            <div class="cart-item" data-product-id="${item.id}">
                <div class="cart-item-image">
                    <img src="../assets/images/products/${item.category}/${item.image}" alt="${item.name}" loading="lazy">
                </div>
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <p class="cart-item-category">${item.category}</p>
                    <div class="cart-item-price">
                        <span class="current-price">${Utils.formatCurrency(item.price)}</span>
                        ${item.originalPrice > item.price ? 
                            `<span class="original-price">${Utils.formatCurrency(item.originalPrice)}</span>` : ''
                        }
                    </div>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-selector">
                        <button class="quantity-btn minus" data-action="decrease">-</button>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="${CONSTANTS.CART.MAX_QUANTITY}">
                        <button class="quantity-btn plus" data-action="increase">+</button>
                    </div>
                    <button class="remove-item-btn" data-action="remove" title="Remove item">
                        🗑️
                    </button>
                </div>
                <div class="cart-item-total">
                    ${Utils.formatCurrency(item.price * item.quantity)}
                </div>
            </div>
        `).join('');

        // Render cart summary
        if (cartSummary) {
            const summary = this.getCartSummary();
            cartSummary.innerHTML = `
                <div class="summary-section">
                    <h3>Order Summary</h3>
                    <div class="summary-row">
                        <span>Subtotal (${summary.itemCount} items)</span>
                        <span>${Utils.formatCurrency(summary.subtotal)}</span>
                    </div>
                    <div class="summary-row">
                        <span>Shipping</span>
                        <span>${summary.freeShippingEligible ? 'FREE' : Utils.formatCurrency(summary.shipping)}</span>
                    </div>
                    <div class="summary-row">
                        <span>Tax</span>
                        <span>${Utils.formatCurrency(summary.tax)}</span>
                    </div>
                    <div class="summary-row total">
                        <span>Total</span>
                        <span>${Utils.formatCurrency(summary.total)}</span>
                    </div>
                    ${!summary.freeShippingEligible ? `
                        <div class="shipping-message">
                            Add ${Utils.formatCurrency(summary.freeShippingThreshold - summary.subtotal)} more for free shipping!
                        </div>
                    ` : ''}
                    <button class="checkout-btn cta-button" ${auth.isLoggedIn() ? '' : 'disabled'}>
                        ${auth.isLoggedIn() ? 'Proceed to Checkout' : 'Please Login to Checkout'}
                    </button>
                </div>
            `;
        }

        this.setupCartEventListeners();
    }

    /**
     * Render checkout summary
     */
    renderCheckoutSummary() {
        const checkoutSummary = document.querySelector('.checkout-summary');
        if (!checkoutSummary || this.isEmpty()) return;

        const summary = this.getCartSummary();
        
        checkoutSummary.innerHTML = `
            <div class="checkout-items">
                ${this.items.map(item => `
                    <div class="checkout-item">
                        <img src="../assets/images/products/${item.category}/${item.image}" alt="${item.name}">
                        <div class="checkout-item-info">
                            <h4>${item.name}</h4>
                            <p>Quantity: ${item.quantity}</p>
                            <span>${Utils.formatCurrency(item.price * item.quantity)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="checkout-totals">
                <div class="total-row">
                    <span>Subtotal:</span>
                    <span>${Utils.formatCurrency(summary.subtotal)}</span>
                </div>
                <div class="total-row">
                    <span>Shipping:</span>
                    <span>${summary.freeShippingEligible ? 'FREE' : Utils.formatCurrency(summary.shipping)}</span>
                </div>
                <div class="total-row">
                    <span>Tax:</span>
                    <span>${Utils.formatCurrency(summary.tax)}</span>
                </div>
                <div class="total-row final-total">
                    <span>Total:</span>
                    <span>${Utils.formatCurrency(summary.total)}</span>
                </div>
            </div>
        `;
    }

    /**
     * Setup event listeners for cart interactions
     */
    setupEventListeners() {
        // Listen for add to cart events
        document.addEventListener('addToCart', (event) => {
            this.addItem(event.detail.product, event.detail.quantity);
        });

        // Listen for auth state changes to update checkout button
        window.addEventListener('authStateChange', () => {
            this.updateCartUI();
        });
    }

    /**
     * Setup cart page event listeners
     */
    setupCartEventListeners() {
        // Quantity controls
        document.querySelectorAll('.quantity-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const action = e.target.getAttribute('data-action');
                const itemElement = e.target.closest('.cart-item');
                const productId = parseInt(itemElement.getAttribute('data-product-id'));
                const input = itemElement.querySelector('.quantity-input');
                let quantity = parseInt(input.value);

                if (action === 'increase') {
                    quantity++;
                } else if (action === 'decrease') {
                    quantity--;
                }

                this.updateQuantity(productId, quantity);
            });
        });

        // Quantity input changes
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const itemElement = e.target.closest('.cart-item');
                const productId = parseInt(itemElement.getAttribute('data-product-id'));
                const quantity = parseInt(e.target.value);
                
                this.updateQuantity(productId, quantity);
            });
        });

        // Remove item buttons
        document.querySelectorAll('.remove-item-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const itemElement = e.target.closest('.cart-item');
                const productId = parseInt(itemElement.getAttribute('data-product-id'));
                this.removeItem(productId);
            });
        });

        // Checkout button
        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (auth.isLoggedIn()) {
                    window.location.href = 'checkout.html';
                } else {
                    Utils.showNotification('Please log in to proceed with checkout.', 'warning');
                }
            });
        }
    }
}

// Initialize cart module
export const cart = new Cart();