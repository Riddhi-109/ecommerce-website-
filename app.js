// Shopping Cart System
class Cart {
    constructor() {
        this.items = this.getCartFromStorage();
        this.updateCartUI();
    }

    getCartFromStorage() {
        const cartData = localStorage.getItem('electrostore_cart');
        return cartData ? JSON.parse(cartData) : [];
    }

    saveCartToStorage() {
        localStorage.setItem('electrostore_cart', JSON.stringify(this.items));
        this.updateCartUI();
    }

    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product._id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                id: product._id,
                name: product.name,
                price: product.price,
                image: product.images[0]?.url || '/images/placeholder.jpg',
                quantity: quantity,
                category: product.category,
                brand: product.brand
            });
        }

        this.saveCartToStorage();
        this.showNotification('Product added to cart!', 'success');
        return true;
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCartToStorage();
        this.showNotification('Product removed from cart', 'info');
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else {
                item.quantity = quantity;
                this.saveCartToStorage();
            }
        }
    }

    clearCart() {
        this.items = [];
        this.saveCartToStorage();
        this.showNotification('Cart cleared', 'info');
    }

    getItemCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    updateCartUI() {
        const cartCountElements = document.querySelectorAll('.cart-count');
        const cartCount = this.getItemCount();
        
        cartCountElements.forEach(element => {
            element.textContent = cartCount;
        });
    }

    showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create new notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            z-index: 10000;
            max-width: 400px;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);

        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }
}

// Create global cart instance
window.cart = new Cart();

// Main Application
class ElectroStoreApp {
    constructor() {
        this.currentPage = 'home';
        this.pages = {
            home: this.homePage,
            products: this.productsPage,
            about: this.aboutPage,
            contact: this.contactPage,
            cart: this.cartPage,
            checkout: this.checkoutPage
        };
        this.checkoutStep = 1;
        this.shippingData = {};
        this.paymentData = {};
        this.init();
    }

    async init() {
        await this.loadHeader();
        await this.loadFooter();
        await this.setupNavigation();
        await this.loadPage(this.getCurrentPage());
        this.setupEventListeners();
    }

    getCurrentPage() {
        const path = window.location.hash.replace('#', '') || 'home';
        return path;
    }

    updateURL(page) {
        window.history.pushState({}, '', `#${page}`);
        document.title = this.getPageTitle(page);
    }

    getPageTitle(page) {
        const titles = {
            home: 'ElectroStore - Home',
            products: 'ElectroStore - Products',
            about: 'ElectroStore - About Us',
            contact: 'ElectroStore - Contact',
            cart: 'ElectroStore - Cart',
            checkout: 'ElectroStore - Checkout'
        };
        return titles[page] || 'ElectroStore';
    }

    async loadHeader() {
        const header = document.getElementById('header');
        header.innerHTML = `
            <header class="header">
                <div class="header-container">
                    <div class="logo">
                        <span class="logo-icon">⚡</span>
                        <span>ElectroStore</span>
                    </div>
                    
                    <nav class="nav">
                        <ul class="nav-list">
                            <li><a href="#home" class="nav-link">Home</a></li>
                            <li><a href="#products" class="nav-link">Products</a></li>
                            <li><a href="#about" class="nav-link">About</a></li>
                            <li><a href="#contact" class="nav-link">Contact</a></li>
                            <li><a href="#cart" class="nav-link">Cart (<span class="cart-count">0</span>)</a></li>
                        </ul>
                    </nav>

                    <div class="header-actions">
                        <div class="search-container">
                            <input type="text" class="search-input" placeholder="Search products...">
                        </div>
                        <button class="action-icon">👤</button>
                    </div>
                </div>
            </header>
        `;
    }

    async loadFooter() {
        const footer = document.getElementById('footer');
        footer.innerHTML = `
            <footer class="footer">
                <div class="footer-container">
                    <div class="footer-section">
                        <h3>ElectroStore</h3>
                        <p>Your trusted partner in electronics since 2010.</p>
                    </div>
                    <div class="footer-section">
                        <h3>Quick Links</h3>
                        <ul class="footer-links">
                            <li><a href="#home">Home</a></li>
                            <li><a href="#products">Products</a></li>
                            <li><a href="#about">About Us</a></li>
                            <li><a href="#contact">Contact</a></li>
                        </ul>
                    </div>
                    <div class="footer-section">
                        <h3>Contact Info</h3>
                        <p>📞 1-800-ELECTRO</p>
                        <p>✉️ support@electrostore.com</p>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; 2024 ElectroStore. All rights reserved.</p>
                </div>
            </footer>
        `;
    }

    setupNavigation() {
        document.addEventListener('click', (e) => {
            if (e.target.matches('a') || e.target.closest('a')) {
                const link = e.target.matches('a') ? e.target : e.target.closest('a');
                const href = link.getAttribute('href');
                
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const page = href.replace('#', '');
                    this.loadPage(page);
                }
            }
        });

        window.addEventListener('popstate', () => {
            this.loadPage(this.getCurrentPage());
        });
    }

    async loadPage(page) {
        this.currentPage = page;
        this.updateURL(page);
        
        const mainContent = document.getElementById('main-content');
        
        switch (page) {
            case 'home':
                mainContent.innerHTML = await this.homePage();
                await this.loadFeaturedProducts();
                break;
            case 'products':
                mainContent.innerHTML = await this.productsPage();
                await this.loadAllProducts();
                break;
            case 'about':
                mainContent.innerHTML = await this.aboutPage();
                break;
            case 'contact':
                mainContent.innerHTML = await this.contactPage();
                break;
            case 'cart':
                mainContent.innerHTML = await this.cartPage();
                this.renderCartPage();
                break;
            case 'checkout':
                mainContent.innerHTML = await this.checkoutPage();
                this.loadCheckoutStep();
                break;
            default:
                mainContent.innerHTML = await this.homePage();
                await this.loadFeaturedProducts();
        }

        this.updateActiveNav();
    }

    updateActiveNav() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${this.currentPage}`) {
                link.classList.add('active');
            }
        });
    }

    async homePage() {
        return `
            <section class="home-page">
                <div class="hero">
                    <div class="hero-content">
                        <h1>Welcome to ElectroStore</h1>
                        <p>Discover the latest in electronics, gadgets, and tech innovations</p>
                        <a href="#products" class="cta-button">Shop Now</a>
                    </div>
                </div>

                <section class="featured-products">
                    <h2>Featured Products</h2>
                    <div class="products-grid" id="featured-products">
                        Loading featured products...
                    </div>
                </section>
            </section>
        `;
    }

    async productsPage() {
        return `
            <section class="products-page">
                <div class="products-header">
                    <h1>All Products</h1>
                    <p>Discover our complete electronics collection</p>
                </div>
                <div class="products-grid" id="all-products">
                    Loading all products...
                </div>
            </section>
        `;
    }

    async aboutPage() {
        return `
            <section class="about-page">
                <div class="about-hero">
                    <h1>About ElectroStore</h1>
                    <p>Your trusted partner in electronics since 2010</p>
                </div>
                <div class="about-content">
                    <h2>Our Story</h2>
                    <p>ElectroStore started with a simple mission: to make the latest electronics accessible to everyone. What began as a small local shop has grown into a leading online destination for tech enthusiasts.</p>
                    <h2>Our Mission</h2>
                    <p>We're committed to providing high-quality electronics, exceptional customer service, and competitive prices. We believe in the power of technology to enhance lives.</p>
                </div>
            </section>
        `;
    }

    async contactPage() {
        return `
            <section class="contact-page">
                <div class="contact-hero">
                    <h1>Contact Us</h1>
                    <p>We're here to help with any questions</p>
                </div>
                <div class="contact-container">
                    <div class="contact-form-container">
                        <h2>Send us a Message</h2>
                        <form class="contact-form">
                            <input type="text" placeholder="Your Name" required>
                            <input type="email" placeholder="Your Email" required>
                            <textarea placeholder="Your Message" required></textarea>
                            <button type="submit" class="cta-button">Send Message</button>
                        </form>
                    </div>
                </div>
            </section>
        `;
    }

    async cartPage() {
        return `
            <section class="cart-page">
                <div class="container">
                    <div class="cart-header">
                        <h1>Shopping Cart</h1>
                        <p>Review your items and proceed to checkout</p>
                    </div>
                    
                    <div class="cart-content">
                        <div class="cart-items" id="cart-items">
                            <!-- Cart items will be loaded here -->
                        </div>
                        
                        <div class="cart-summary" id="cart-summary">
                            <!-- Cart summary will be loaded here -->
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    async checkoutPage() {
        return `
            <section class="checkout-page">
                <div class="container">
                    <div class="checkout-header">
                        <h1>Checkout</h1>
                        <div class="checkout-steps">
                            <div class="step ${this.checkoutStep >= 1 ? 'active' : ''} ${this.checkoutStep > 1 ? 'completed' : ''}">
                                <span class="step-number">1</span>
                                <span class="step-label">Shipping</span>
                            </div>
                            <div class="step ${this.checkoutStep >= 2 ? 'active' : ''} ${this.checkoutStep > 2 ? 'completed' : ''}">
                                <span class="step-number">2</span>
                                <span class="step-label">Payment</span>
                            </div>
                            <div class="step ${this.checkoutStep >= 3 ? 'active' : ''} ${this.checkoutStep > 3 ? 'completed' : ''}">
                                <span class="step-number">3</span>
                                <span class="step-label">Review</span>
                            </div>
                            <div class="step ${this.checkoutStep >= 4 ? 'active' : ''}">
                                <span class="step-number">4</span>
                                <span class="step-label">Confirmation</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="checkout-content">
                        <div class="checkout-form" id="checkout-form">
                            <!-- Checkout steps will be loaded here -->
                        </div>
                        
                        <div class="order-summary" id="order-summary">
                            <!-- Order summary will be loaded here -->
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    // API Service
    async apiRequest(endpoint) {
        try {
            const response = await fetch(`/api${endpoint}`);
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, data: { products: [] } };
        }
    }

    // Load featured products
    async loadFeaturedProducts() {
        const response = await this.apiRequest('/products/featured');
        const products = response.data.products;
        
        const container = document.getElementById('featured-products');
        if (container) {
            container.innerHTML = products.map(product => this.createProductCard(product)).join('');
        }
    }

    // Load all products
    async loadAllProducts() {
        const response = await this.apiRequest('/products');
        const products = response.data.products;
        
        const container = document.getElementById('all-products');
        if (container) {
            container.innerHTML = products.map(product => this.createProductCard(product)).join('');
        }
    }

    // Create product card HTML
    createProductCard(product) {
    // Generate a unique color based on product ID for placeholder
    const colors = [
        'linear-gradient(135deg, #4a90e2, #87ceeb)',  // Blue gradient
        'linear-gradient(135deg, #a67c52, #d7b899)',  // Brown gradient
        'linear-gradient(135deg, #48bb78, #68d391)',  // Green gradient
        'linear-gradient(135deg, #ed8936, #f6ad55)',  // Orange gradient
        'linear-gradient(135deg, #9f7aea, #b794f4)',  // Purple gradient
        'linear-gradient(135deg, #f56565, #fc8181)'   // Red gradient
    ];
    
    // Use product ID to pick a consistent color
    const colorIndex = parseInt(product._id) % colors.length;
    const gradient = colors[colorIndex];
    
    // Product icon based on category
    const getCategoryIcon = (category) => {
        const icons = {
            'smartphones': '📱',
            'laptops': '💻',
            'accessories': '🎧'
        };
        return icons[category] || '📦';
    };

    return `
        <div class="product-card">
            <div class="product-image" style="background: ${gradient}">
                <div class="product-placeholder">
                    <span class="product-icon">${getCategoryIcon(product.category)}</span>
                    <span class="product-brand">${product.brand}</span>
                </div>
            </div>
            <div class="product-content">
                <div class="product-category">${product.category}</div>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-rating">
                    <div class="stars">${this.generateStars(product.rating)}</div>
                    <span class="rating-value">${product.rating}</span>
                </div>
                <p class="product-description">${product.description}</p>
                <div class="product-price">
                    <span class="current-price">$${product.price}</span>
                </div>
                <button class="add-to-cart-btn" onclick="window.currentApp.addToCart('${product._id}')">
                    Add to Cart
                </button>
            </div>
        </div>
    `;
}

    generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += i <= rating ? '★' : '☆';
        }
        return stars;
    }

    // Add to cart functionality
    async addToCart(productId) {
        console.log('Adding to cart:', productId);
        
        try {
            const response = await this.apiRequest('/products');
            const products = response.data.products;
            const product = products.find(p => p._id === productId);
            
            if (product) {
                window.cart.addItem(product);
                
                // Visual feedback
                const buttons = document.querySelectorAll(`[onclick*="${productId}"]`);
                buttons.forEach(button => {
                    const originalText = button.textContent;
                    button.textContent = 'Added!';
                    button.classList.add('added');
                    
                    setTimeout(() => {
                        button.textContent = originalText;
                        button.classList.remove('added');
                    }, 2000);
                });
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            window.cart.showNotification('Error adding product to cart', 'error');
        }
    }

    // Cart page rendering
    renderCartPage() {
        this.renderCartItems();
        this.renderCartSummary();
    }

   renderCartItems() {
    const container = document.getElementById('cart-items');
    if (!container) return;

    if (window.cart.items.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h3>Your cart is empty</h3>
                <p>Browse our products and add items to your cart.</p>
                <a href="#products" class="cta-button">Start Shopping</a>
            </div>
        `;
        return;
    }

    container.innerHTML = window.cart.items.map(item => {
        // Generate consistent color for cart items
        const colors = [
            'linear-gradient(135deg, #4a90e2, #87ceeb)',
            'linear-gradient(135deg, #a67c52, #d7b899)',
            'linear-gradient(135deg, #48bb78, #68d391)',
            'linear-gradient(135deg, #ed8936, #f6ad55)'
        ];
        const colorIndex = parseInt(item.id) % colors.length;
        const gradient = colors[colorIndex];
        
        const getCategoryIcon = (category) => {
            const icons = {
                'smartphones': '📱',
                'laptops': '💻',
                'accessories': '🎧'
            };
            return icons[category] || '📦';
        };

        return `
            <div class="cart-item" data-product-id="${item.id}">
                <div class="cart-item-image" style="background: ${gradient}">
                    <div class="product-placeholder">
                        <span class="product-icon">${getCategoryIcon(item.category)}</span>
                    </div>
                </div>
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <p class="cart-item-category">${item.category}</p>
                    <div class="cart-item-price">
                        <span class="current-price">$${item.price}</span>
                    </div>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-selector">
                        <button class="quantity-btn minus" onclick="window.cart.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="10" onchange="window.cart.updateQuantity('${item.id}', parseInt(this.value))">
                        <button class="quantity-btn plus" onclick="window.cart.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                    </div>
                    <button class="remove-item-btn" onclick="window.cart.removeItem('${item.id}')" title="Remove item">
                        🗑️ Remove
                    </button>
                </div>
                <div class="cart-item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `;
    }).join('');
}

    renderCartSummary() {
        const container = document.getElementById('cart-summary');
        if (!container) return;

        if (window.cart.items.length === 0) {
            container.innerHTML = '';
            return;
        }

        const subtotal = window.cart.getTotalPrice();
        const tax = subtotal * 0.08;
        const shipping = subtotal > 99 ? 0 : 9.99;
        const total = subtotal + tax + shipping;

        container.innerHTML = `
            <div class="summary-section">
                <h3>Order Summary</h3>
                <div class="summary-row">
                    <span>Subtotal (${window.cart.getItemCount()} items)</span>
                    <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping</span>
                    <span>${subtotal > 99 ? 'FREE' : '$9.99'}</span>
                </div>
                <div class="summary-row">
                    <span>Tax</span>
                    <span>$${tax.toFixed(2)}</span>
                </div>
                <div class="summary-row total">
                    <span>Total</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                ${subtotal < 99 ? `
                    <div class="shipping-message">
                        Add $${(99 - subtotal).toFixed(2)} more for free shipping!
                    </div>
                ` : ''}
                <button class="checkout-btn cta-button" onclick="window.currentApp.goToCheckout()">
                    Proceed to Checkout
                </button>
                <button class="clear-cart-btn" onclick="window.cart.clearCart()">
                    Clear Cart
                </button>
            </div>
        `;
    }

    // Checkout functionality
    goToCheckout() {
        if (window.cart.items.length === 0) {
            window.cart.showNotification('Your cart is empty', 'error');
            return;
        }
        window.location.hash = 'checkout';
    }

    loadCheckoutStep() {
        const formContainer = document.getElementById('checkout-form');
        if (!formContainer) return;

        switch (this.checkoutStep) {
            case 1:
                formContainer.innerHTML = this.shippingStep();
                break;
            case 2:
                formContainer.innerHTML = this.paymentStep();
                break;
            case 3:
                formContainer.innerHTML = this.reviewStep();
                break;
            case 4:
                formContainer.innerHTML = this.confirmationStep();
                break;
        }

        this.loadOrderSummary();
        this.setupCheckoutEventListeners();
    }

    shippingStep() {
        return `
            <div class="checkout-step" id="shipping-step">
                <h2>Shipping Information</h2>
                <form class="shipping-form" id="shipping-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="firstName">First Name *</label>
                            <input type="text" id="firstName" name="firstName" required>
                        </div>
                        <div class="form-group">
                            <label for="lastName">Last Name *</label>
                            <input type="text" id="lastName" name="lastName" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="email">Email Address *</label>
                        <input type="email" id="email" name="email" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="phone">Phone Number *</label>
                        <input type="tel" id="phone" name="phone" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="address">Street Address *</label>
                        <input type="text" id="address" name="address" required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="city">City *</label>
                            <input type="text" id="city" name="city" required>
                        </div>
                        <div class="form-group">
                            <label for="state">State *</label>
                            <input type="text" id="state" name="state" required>
                        </div>
                        <div class="form-group">
                            <label for="zipCode">ZIP Code *</label>
                            <input type="text" id="zipCode" name="zipCode" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="country">Country *</label>
                        <select id="country" name="country" required>
                            <option value="">Select Country</option>
                            <option value="US">United States</option>
                            <option value="CA">Canada</option>
                            <option value="UK">United Kingdom</option>
                        </select>
                    </div>
                    
                    <div class="checkout-actions">
                        <button type="button" class="btn-secondary" onclick="window.currentApp.goBackToCart()">Back to Cart</button>
                        <button type="submit" class="btn-primary">Continue to Payment</button>
                    </div>
                </form>
            </div>
        `;
    }

    paymentStep() {
        return `
            <div class="checkout-step" id="payment-step">
                <h2>Payment Method</h2>
                <form class="payment-form" id="payment-form">
                    <div class="payment-methods">
                        <label class="payment-method">
                            <input type="radio" name="paymentMethod" value="card" checked>
                            <span class="checkmark"></span>
                            Credit/Debit Card
                        </label>
                        <label class="payment-method">
                            <input type="radio" name="paymentMethod" value="paypal">
                            <span class="checkmark"></span>
                            PayPal
                        </label>
                    </div>
                    
                    <div class="card-form" id="card-form">
                        <div class="form-group">
                            <label for="cardNumber">Card Number *</label>
                            <input type="text" id="cardNumber" name="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19">
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="expiryDate">Expiry Date *</label>
                                <input type="text" id="expiryDate" name="expiryDate" placeholder="MM/YY" maxlength="5">
                            </div>
                            <div class="form-group">
                                <label for="cvv">CVV *</label>
                                <input type="text" id="cvv" name="cvv" placeholder="123" maxlength="3">
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label for="nameOnCard">Name on Card *</label>
                            <input type="text" id="nameOnCard" name="nameOnCard">
                        </div>
                    </div>
                    
                    <div class="checkout-actions">
                        <button type="button" class="btn-secondary" onclick="window.currentApp.previousStep()">Back to Shipping</button>
                        <button type="submit" class="btn-primary">Continue to Review</button>
                    </div>
                </form>
            </div>
        `;
    }

    reviewStep() {
        const subtotal = window.cart.getTotalPrice();
        const tax = subtotal * 0.08;
        const shipping = subtotal > 99 ? 0 : 9.99;
        const total = subtotal + tax + shipping;

        return `
            <div class="checkout-step" id="review-step">
                <h2>Review Your Order</h2>
                
                <div class="review-section">
                    <h3>Shipping Information</h3>
                    <div class="review-info">
                        <p><strong>${this.shippingData.firstName} ${this.shippingData.lastName}</strong></p>
                        <p>${this.shippingData.address}</p>
                        <p>${this.shippingData.city}, ${this.shippingData.state} ${this.shippingData.zipCode}</p>
                        <p>${this.shippingData.email}</p>
                        <p>${this.shippingData.phone}</p>
                    </div>
                    <button type="button" class="btn-link" onclick="window.currentApp.goToStep(1)">Edit</button>
                </div>
                
                <div class="review-section">
                    <h3>Payment Method</h3>
                    <div class="review-info">
                        <p><strong>${this.paymentData.paymentMethod === 'card' ? 'Credit Card' : 'PayPal'}</strong></p>
                        ${this.paymentData.paymentMethod === 'card' ? `
                            <p>Card ending in ${this.paymentData.cardNumber ? this.paymentData.cardNumber.slice(-4) : '****'}</p>
                            <p>Expires ${this.paymentData.expiryDate || '**/**'}</p>
                        ` : ''}
                    </div>
                    <button type="button" class="btn-link" onclick="window.currentApp.goToStep(2)">Edit</button>
                </div>
                
                <div class="review-section">
                    <h3>Order Summary</h3>
                    <div class="order-items">
                        ${window.cart.items.map(item => `
                            <div class="order-item">
                                <img src="${item.image}" alt="${item.name}">
                                <div class="item-details">
                                    <h4>${item.name}</h4>
                                    <p>Quantity: ${item.quantity}</p>
                                </div>
                                <div class="item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="order-totals">
                        <div class="total-row">
                            <span>Subtotal:</span>
                            <span>$${subtotal.toFixed(2)}</span>
                        </div>
                        <div class="total-row">
                            <span>Shipping:</span>
                            <span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span>
                        </div>
                        <div class="total-row">
                            <span>Tax:</span>
                            <span>$${tax.toFixed(2)}</span>
                        </div>
                        <div class="total-row final-total">
                            <span>Total:</span>
                            <span>$${total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
                
                <div class="checkout-actions">
                    <button type="button" class="btn-secondary" onclick="window.currentApp.previousStep()">Back to Payment</button>
                    <button type="button" class="btn-primary" onclick="window.currentApp.placeOrder()">Place Order</button>
                </div>
            </div>
        `;
    }

    confirmationStep() {
        return `
            <div class="checkout-step" id="confirmation-step">
                <div class="confirmation-content">
                    <div class="confirmation-icon">✅</div>
                    <h2>Order Confirmed!</h2>
                    <p class="confirmation-message">Thank you for your order. Your order has been successfully placed.</p>
                    
                    <div class="order-details">
                        <p><strong>Order Number:</strong> #${this.generateOrderNumber()}</p>
                        <p><strong>Order Date:</strong> ${new Date().toLocaleDateString()}</p>
                        <p><strong>Total Amount:</strong> $${this.calculateOrderTotal().toFixed(2)}</p>
                    </div>
                    
                    <div class="confirmation-actions">
                        <button type="button" class="btn-primary" onclick="window.currentApp.continueShopping()">Continue Shopping</button>
                        <button type="button" class="btn-secondary" onclick="window.currentApp.viewOrder()">View Order Details</button>
                    </div>
                </div>
            </div>
        `;
    }

    // Checkout navigation methods
    goToStep(step) {
        this.checkoutStep = step;
        this.loadCheckoutStep();
    }

    previousStep() {
        if (this.checkoutStep > 1) {
            this.checkoutStep--;
            this.loadCheckoutStep();
        }
    }

    nextStep() {
        if (this.checkoutStep < 4) {
            this.checkoutStep++;
            this.loadCheckoutStep();
        }
    }

    goBackToCart() {
        window.location.hash = 'cart';
    }

    // Load order summary sidebar
    loadOrderSummary() {
        const summaryContainer = document.getElementById('order-summary');
        if (!summaryContainer || this.checkoutStep === 4) {
            if (summaryContainer) summaryContainer.innerHTML = '';
            return;
        }

        const subtotal = window.cart.getTotalPrice();
        const tax = subtotal * 0.08;
        const shipping = subtotal > 99 ? 0 : 9.99;
        const total = subtotal + tax + shipping;

       // In the loadOrderSummary method, update the summary items:
summaryContainer.innerHTML = `
    <div class="summary-card">
        <h3>Order Summary</h3>
        <div class="summary-items">
            ${window.cart.items.map(item => {
                const colors = [
                    'linear-gradient(135deg, #4a90e2, #87ceeb)',
                    'linear-gradient(135deg, #a67c52, #d7b899)',
                    'linear-gradient(135deg, #48bb78, #68d391)'
                ];
                const colorIndex = parseInt(item.id) % colors.length;
                const gradient = colors[colorIndex];
                
                const getCategoryIcon = (category) => {
                    const icons = {
                        'smartphones': '📱',
                        'laptops': '💻',
                        'accessories': '🎧'
                    };
                    return icons[category] || '📦';
                };

                return `
                    <div class="summary-item">
                        <div class="summary-image" style="background: ${gradient}; width: 50px; height: 50px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.5rem;">
                            ${getCategoryIcon(item.category)}
                        </div>
                        <div class="item-info">
                            <span class="item-name">${item.name}</span>
                            <span class="item-quantity">Qty: ${item.quantity}</span>
                        </div>
                        <span class="item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `;
            }).join('')}
        </div>
        
        <div class="summary-totals">
            <div class="total-row">
                <span>Subtotal:</span>
                <span>$${subtotal.toFixed(2)}</span>
            </div>
            <div class="total-row">
                <span>Shipping:</span>
                <span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span>
            </div>
            <div class="total-row">
                <span>Tax:</span>
                <span>$${tax.toFixed(2)}</span>
            </div>
            <div class="total-row final-total">
                <span>Total:</span>
                <span>$${total.toFixed(2)}</span>
            </div>
        </div>
    </div>
`;
    }

    // Setup checkout event listeners
    setupCheckoutEventListeners() {
        // Shipping form submission
        const shippingForm = document.getElementById('shipping-form');
        if (shippingForm) {
            shippingForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (this.validateShippingForm()) {
                    this.shippingData = this.getFormData(shippingForm);
                    this.nextStep();
                }
            });
        }

        // Payment form submission
        const paymentForm = document.getElementById('payment-form');
        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (this.validatePaymentForm()) {
                    this.paymentData = this.getFormData(paymentForm);
                    this.nextStep();
                }
            });
        }

        // Payment method toggle
        const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
        paymentMethods.forEach(method => {
            method.addEventListener('change', (e) => {
                const cardForm = document.getElementById('card-form');
                if (cardForm) {
                    cardForm.style.display = e.target.value === 'card' ? 'block' : 'none';
                }
            });
        });
    }

    // Form validation
    validateShippingForm() {
        const form = document.getElementById('shipping-form');
        const inputs = form.querySelectorAll('input[required], select[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!input.value.trim()) {
                isValid = false;
                input.classList.add('error');
            } else {
                input.classList.remove('error');
            }
        });

        if (!isValid) {
            window.cart.showNotification('Please fill all required fields', 'error');
        }

        return isValid;
    }

    validatePaymentForm() {
        const form = document.getElementById('payment-form');
        const paymentMethod = form.querySelector('input[name="paymentMethod"]:checked').value;
        
        if (paymentMethod === 'card') {
            const cardNumber = document.getElementById('cardNumber');
            const expiryDate = document.getElementById('expiryDate');
            const cvv = document.getElementById('cvv');
            const nameOnCard = document.getElementById('nameOnCard');

            let isValid = true;

            // Simple validation
            if (!cardNumber.value.trim() || cardNumber.value.replace(/\s/g, '').length !== 16) {
                cardNumber.classList.add('error');
                isValid = false;
            } else {
                cardNumber.classList.remove('error');
            }

            if (!expiryDate.value.trim() || !/^\d{2}\/\d{2}$/.test(expiryDate.value)) {
                expiryDate.classList.add('error');
                isValid = false;
            } else {
                expiryDate.classList.remove('error');
            }

            if (!cvv.value.trim() || cvv.value.length !== 3) {
                cvv.classList.add('error');
                isValid = false;
            } else {
                cvv.classList.remove('error');
            }

            if (!nameOnCard.value.trim()) {
                nameOnCard.classList.add('error');
                isValid = false;
            } else {
                nameOnCard.classList.remove('error');
            }

            if (!isValid) {
                window.cart.showNotification('Please check your payment information', 'error');
            }

            return isValid;
        }

        return true; // PayPal doesn't need additional validation
    }

    // Get form data
    getFormData(form) {
        const formData = new FormData(form);
        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        return data;
    }

    // Place order
    async placeOrder() {
        try {
            // Simulate API call to create order
            window.cart.showNotification('Processing your order...', 'info');
            
            // Simulate processing delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Clear cart and move to confirmation
            window.cart.clearCart();
            this.nextStep();
            
        } catch (error) {
            console.error('Error placing order:', error);
            window.cart.showNotification('Error placing order. Please try again.', 'error');
        }
    }

    // Utility methods
    generateOrderNumber() {
        return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    calculateOrderTotal() {
        const subtotal = window.cart.getTotalPrice();
        const tax = subtotal * 0.08;
        const shipping = subtotal > 99 ? 0 : 9.99;
        return subtotal + tax + shipping;
    }

    continueShopping() {
        window.location.hash = 'home';
        this.checkoutStep = 1; // Reset checkout
    }

    viewOrder() {
        window.cart.showNotification('Order details page coming soon!', 'info');
    }

    setupEventListeners() {
        // Basic event listeners if needed
    }
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
    window.currentApp = new ElectroStoreApp();
});