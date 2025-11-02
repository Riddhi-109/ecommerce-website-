import { CONSTANTS, SORT_OPTIONS, FILTER_TYPES } from '../config/constants.js';
import { Utils } from './utils.js';
import { cart } from './cart.js';

/**
 * Products Module - Handles product display, filtering, and search
 */
export class Products {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.currentFilters = {
            category: [],
            brand: [],
            price: CONSTANTS.PRODUCT.MAX_PRICE,
            rating: 0,
            featured: false
        };
        this.currentSort = SORT_OPTIONS.FEATURED;
        this.currentPage = 1;
        this.itemsPerPage = CONSTANTS.PRODUCT.ITEMS_PER_PAGE;
        this.searchTerm = '';

        this.init();
    }

    /**
     * Initialize products module
     */
    async init() {
        await this.loadProducts();
        this.setupEventListeners();
        this.renderAllProducts();
    }

    /**
     * Load products from JSON file
     */
    async loadProducts() {
        try {
            const response = await fetch('../data/products.json');
            const data = await response.json();
            this.products = data.products;
            this.filteredProducts = [...this.products];
        } catch (error) {
            console.error('Error loading products:', error);
            Utils.showNotification('Error loading products. Please refresh the page.', 'error');
        }
    }

    /**
     * Get all products
     */
    getAllProducts() {
        return this.products;
    }

    /**
     * Get products by category
     */
    getProductsByCategory(category) {
        return this.products.filter(product => product.category === category);
    }

    /**
     * Get featured products
     */
    getFeaturedProducts() {
        return this.products.filter(product => product.isFeatured);
    }

    /**
     * Get new products
     */
    getNewProducts() {
        return this.products.filter(product => product.isNew);
    }

    /**
     * Search products
     */
    searchProducts(term) {
        this.searchTerm = term.toLowerCase().trim();
        this.applyFilters();
    }

    /**
     * Apply current filters
     */
    applyFilters() {
        let filtered = [...this.products];

        // Apply search filter
        if (this.searchTerm) {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(this.searchTerm) ||
                product.description.toLowerCase().includes(this.searchTerm) ||
                product.brand.toLowerCase().includes(this.searchTerm) ||
                product.category.toLowerCase().includes(this.searchTerm)
            );
        }

        // Apply category filters
        if (this.currentFilters.category.length > 0) {
            filtered = filtered.filter(product =>
                this.currentFilters.category.includes(product.category)
            );
        }

        // Apply brand filters
        if (this.currentFilters.brand.length > 0) {
            filtered = filtered.filter(product =>
                this.currentFilters.brand.includes(product.brand)
            );
        }

        // Apply price filter
        filtered = filtered.filter(product =>
            product.price <= this.currentFilters.price
        );

        // Apply rating filter
        if (this.currentFilters.rating > 0) {
            filtered = filtered.filter(product =>
                product.rating >= this.currentFilters.rating
            );
        }

        // Apply featured filter
        if (this.currentFilters.featured) {
            filtered = filtered.filter(product => product.isFeatured);
        }

        this.filteredProducts = filtered;
        this.sortProducts();
        this.currentPage = 1;
        this.renderFilteredProducts();
    }

    /**
     * Sort products based on current sort option
     */
    sortProducts() {
        switch (this.currentSort) {
            case SORT_OPTIONS.PRICE_LOW:
                this.filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case SORT_OPTIONS.PRICE_HIGH:
                this.filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case SORT_OPTIONS.NAME:
                this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case SORT_OPTIONS.RATING:
                this.filteredProducts.sort((a, b) => b.rating - a.rating);
                break;
            case SORT_OPTIONS.NEWEST:
                this.filteredProducts.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
                break;
            case SORT_OPTIONS.FEATURED:
            default:
                this.filteredProducts.sort((a, b) => {
                    if (a.isFeatured && !b.isFeatured) return -1;
                    if (!a.isFeatured && b.isFeatured) return 1;
                    return b.rating - a.rating;
                });
                break;
        }
    }

    /**
     * Update filters
     */
    updateFilters(newFilters) {
        this.currentFilters = { ...this.currentFilters, ...newFilters };
        this.applyFilters();
    }

    /**
     * Update sort option
     */
    updateSort(sortOption) {
        this.currentSort = sortOption;
        this.sortProducts();
        this.renderFilteredProducts();
    }

    /**
     * Clear all filters
     */
    clearFilters() {
        this.currentFilters = {
            category: [],
            brand: [],
            price: CONSTANTS.PRODUCT.MAX_PRICE,
            rating: 0,
            featured: false
        };
        this.searchTerm = '';
        this.currentSort = SORT_OPTIONS.FEATURED;
        this.applyFilters();
        
        // Reset filter UI
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });
        document.querySelectorAll('input[type="range"]').forEach(range => {
            range.value = range.max;
        });
        document.querySelectorAll('select').forEach(select => {
            select.value = SORT_OPTIONS.FEATURED;
        });
    }

    /**
     * Get product by ID
     */
    getProductById(id) {
        return this.products.find(product => product.id === id);
    }

    /**
     * Render all products (initial load)
     */
    renderAllProducts() {
        this.renderFeaturedProducts();
        this.renderCategoryProducts();
        this.renderProductsGrid();
    }

    /**
     * Render featured products on homepage
     */
    renderFeaturedProducts() {
        const featuredContainer = document.getElementById('featured-products');
        if (!featuredContainer) return;

        const featuredProducts = this.getFeaturedProducts().slice(0, 6);
        
        if (featuredProducts.length === 0) {
            featuredContainer.innerHTML = '<p>No featured products available.</p>';
            return;
        }

        featuredContainer.innerHTML = featuredProducts.map(product => 
            this.createProductCard(product)
        ).join('');
    }

    /**
     * Render products by category on category pages
     */
    renderCategoryProducts() {
        const categoryContainers = document.querySelectorAll('[data-category]');
        
        categoryContainers.forEach(container => {
            const category = container.getAttribute('data-category');
            const products = this.getProductsByCategory(category);
            
            container.innerHTML = products.map(product =>
                this.createProductCard(product)
            ).join('');
        });
    }

    /**
     * Render filtered products in products grid
     */
    renderFilteredProducts() {
        const productsGrid = document.getElementById('all-products');
        const productsShown = document.getElementById('products-shown');
        const productsTotal = document.getElementById('products-total');
        const loadMoreBtn = document.getElementById('load-more');

        if (!productsGrid) return;

        // Calculate pagination
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const productsToShow = this.filteredProducts.slice(0, endIndex);

        // Update counts
        if (productsShown) {
            productsShown.textContent = Math.min(endIndex, this.filteredProducts.length);
        }
        if (productsTotal) {
            productsTotal.textContent = this.filteredProducts.length;
        }

        // Render products
        productsGrid.innerHTML = productsToShow.map(product =>
            this.createProductCard(product)
        ).join('');

        // Show/hide load more button
        if (loadMoreBtn) {
            if (endIndex >= this.filteredProducts.length) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'block';
            }
        }

        this.setupProductCardEventListeners();
    }

    /**
     * Create product card HTML
     */
    createProductCard(product) {
        const discount = product.originalPrice > product.price ? 
            Math.round((1 - product.price / product.originalPrice) * 100) : 0;

        const stockStatus = product.stock === 0 ? 'out-of-stock' : 
                           product.stock < 10 ? 'low-stock' : 'in-stock';

        const stockText = product.stock === 0 ? 'Out of Stock' :
                         product.stock < 10 ? `Only ${product.stock} left` : 'In Stock';

        return `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <img src="../assets/images/products/${product.category}/${product.images[0]}" 
                         alt="${product.name}" loading="lazy">
                    
                    <!-- Product Badges -->
                    <div class="product-badges">
                        ${product.isNew ? '<span class="product-badge badge-new">New</span>' : ''}
                        ${discount > 0 ? `<span class="product-badge badge-sale">-${discount}%</span>` : ''}
                        ${product.isFeatured ? '<span class="product-badge badge-featured">Featured</span>' : ''}
                        ${product.stock === 0 ? '<span class="product-badge badge-out-of-stock">Sold Out</span>' : ''}
                    </div>

                    <!-- Product Actions -->
                    <div class="product-actions">
                        <button class="action-btn quick-view" title="Quick View">
                            👁️
                        </button>
                        <button class="action-btn wishlist" title="Add to Wishlist">
                            ♡
                        </button>
                    </div>
                </div>

                <div class="product-content">
                    <div class="product-category">${product.category}</div>
                    <h3 class="product-title">
                        <a href="product-details.html?id=${product.id}">${product.name}</a>
                    </h3>
                    
                    <div class="product-rating">
                        <div class="stars">${Utils.generateStarRating(product.rating)}</div>
                        <span class="rating-value">${product.rating}</span>
                        <span class="review-count">(${Utils.formatNumber(product.reviewCount)})</span>
                    </div>

                    <div class="product-features">
                        ${product.features.slice(0, 2).map(feature => `
                            <div class="product-feature">✓ ${feature}</div>
                        `).join('')}
                    </div>

                    <div class="product-price">
                        <span class="current-price">${Utils.formatCurrency(product.price)}</span>
                        ${product.originalPrice > product.price ? 
                            `<span class="original-price">${Utils.formatCurrency(product.originalPrice)}</span>` : ''
                        }
                        ${discount > 0 ? `<span class="discount">Save ${discount}%</span>` : ''}
                    </div>

                    <div class="stock-status ${stockStatus}">${stockText}</div>

                    <button class="add-to-cart-btn" ${product.stock === 0 ? 'disabled' : ''}>
                        ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Load more products for pagination
     */
    loadMoreProducts() {
        this.currentPage++;
        this.renderFilteredProducts();
    }

    /**
     * Setup event listeners for product interactions
     */
    setupEventListeners() {
        // Search functionality
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            const debouncedSearch = Utils.debounce((term) => {
                this.searchProducts(term);
            }, 300);

            searchInput.addEventListener('input', (e) => {
                debouncedSearch(e.target.value);
            });
        }

        // Filter checkboxes
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const filterType = e.target.name;
                const filterValue = e.target.value;
                const isChecked = e.target.checked;

                this.updateFilterArray(filterType, filterValue, isChecked);
            });
        });

        // Price range slider
        const priceSlider = document.querySelector('.price-slider');
        if (priceSlider) {
            priceSlider.addEventListener('input', Utils.debounce((e) => {
                this.updateFilters({ price: parseInt(e.target.value) });
            }, 300));
        }

        // Sort options
        const sortSelect = document.getElementById('sort');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.updateSort(e.target.value);
            });
        }

        // Apply filters button
        const applyFiltersBtn = document.querySelector('.apply-filters');
        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => {
                this.applyFilters();
            });
        }

        // Clear filters button
        const clearFiltersBtn = document.querySelector('.clear-filters');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                this.clearFilters();
            });
        }

        // Load more button
        const loadMoreBtn = document.getElementById('load-more');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.loadMoreProducts();
            });
        }

        // Category cards on homepage
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const category = e.currentTarget.getAttribute('data-category');
                window.location.href = `products.html?category=${category}`;
            });
        });
    }

    /**
     * Setup product card event listeners
     */
    setupProductCardEventListeners() {
        // Add to cart buttons
        document.querySelectorAll('.add-to-cart-btn:not(:disabled)').forEach(button => {
            button.addEventListener('click', (e) => {
                const productCard = e.target.closest('.product-card');
                const productId = parseInt(productCard.getAttribute('data-product-id'));
                const product = this.getProductById(productId);
                
                if (product) {
                    cart.addItem(product);
                    
                    // Visual feedback
                    const originalText = e.target.textContent;
                    e.target.textContent = 'Added!';
                    e.target.classList.add('added');
                    
                    setTimeout(() => {
                        e.target.textContent = originalText;
                        e.target.classList.remove('added');
                    }, 2000);
                }
            });
        });

        // Quick view buttons
        document.querySelectorAll('.action-btn.quick-view').forEach(button => {
            button.addEventListener('click', (e) => {
                const productCard = e.target.closest('.product-card');
                const productId = parseInt(productCard.getAttribute('data-product-id'));
                this.showQuickView(productId);
            });
        });

        // Wishlist buttons
        document.querySelectorAll('.action-btn.wishlist').forEach(button => {
            button.addEventListener('click', (e) => {
                const productCard = e.target.closest('.product-card');
                const productId = parseInt(productCard.getAttribute('data-product-id'));
                this.toggleWishlist(productId, e.target);
            });
        });
    }

    /**
     * Update filter array (category or brand)
     */
    updateFilterArray(filterType, value, isChecked) {
        if (isChecked) {
            this.currentFilters[filterType].push(value);
        } else {
            this.currentFilters[filterType] = this.currentFilters[filterType].filter(
                item => item !== value
            );
        }
    }

    /**
     * Show quick view modal
     */
    showQuickView(productId) {
        const product = this.getProductById(productId);
        if (!product) return;

        // In a real implementation, you would show a modal with detailed product info
        Utils.showNotification(`Quick view for ${product.name} would open here.`, 'info');
    }

    /**
     * Toggle product in wishlist
     */
    toggleWishlist(productId, button) {
        let wishlist = JSON.parse(localStorage.getItem(CONSTANTS.STORAGE_KEYS.WISHLIST) || '[]');
        const isInWishlist = wishlist.includes(productId);

        if (isInWishlist) {
            wishlist = wishlist.filter(id => id !== productId);
            button.textContent = '♡';
            Utils.showNotification('Removed from wishlist.', 'info');
        } else {
            wishlist.push(productId);
            button.textContent = '♥';
            button.classList.add('active');
            Utils.showNotification(CONSTANTS.MESSAGES.ADD_TO_WISHLIST_SUCCESS, 'success');
        }

        localStorage.setItem(CONSTANTS.STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    }
}

// Initialize products module
export const products = new Products();