// Application Constants
export const CONSTANTS = {
    // API Endpoints
    API_BASE_URL: 'https://api.electrostore.com/v1',
    
    // Local Storage Keys
    STORAGE_KEYS: {
        CART: 'electrostore_cart',
        WISHLIST: 'electrostore_wishlist',
        USER: 'electrostore_user',
        THEME: 'electrostore_theme'
    },
    
    // Product Configuration
    PRODUCT: {
        ITEMS_PER_PAGE: 12,
        MAX_PRICE: 5000,
        CURRENCY: 'USD',
        CURRENCY_SYMBOL: '$'
    },
    
    // Cart Configuration
    CART: {
        MAX_QUANTITY: 10,
        MIN_QUANTITY: 1,
        SHIPPING_THRESHOLD: 99,
        FREE_SHIPPING_MESSAGE: 'Free shipping on orders over $99',
        TAX_RATE: 0.08 // 8%
    },
    
    // Validation Rules
    VALIDATION: {
        EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        PHONE: /^\+?[\d\s-()]{10,}$/,
        ZIP_CODE: /^\d{5}(-\d{4})?$/,
        CARD_NUMBER: /^\d{16}$/,
        CVV: /^\d{3,4}$/
    },
    
    // Messages
    MESSAGES: {
        ADD_TO_CART_SUCCESS: 'Product added to cart!',
        ADD_TO_WISHLIST_SUCCESS: 'Product added to wishlist!',
        REMOVE_FROM_CART: 'Product removed from cart',
        CART_EMPTY: 'Your cart is empty',
        WISHLIST_EMPTY: 'Your wishlist is empty',
        ORDER_SUCCESS: 'Thank you for your order!',
        CONTACT_SUCCESS: 'Message sent successfully!'
    },
    
    // Error Messages
    ERRORS: {
        NETWORK_ERROR: 'Network error. Please check your connection.',
        PRODUCT_NOT_FOUND: 'Product not found.',
        CART_UPDATE_FAILED: 'Failed to update cart.',
        WISHLIST_UPDATE_FAILED: 'Failed to update wishlist.',
        INVALID_EMAIL: 'Please enter a valid email address.',
        REQUIRED_FIELD: 'This field is required.'
    },
    
    // Breakpoints for responsive design
    BREAKPOINTS: {
        MOBILE: 768,
        TABLET: 1024,
        DESKTOP: 1200
    },
    
    // Animation Durations
    ANIMATION: {
        FAST: 150,
        BASE: 250,
        SLOW: 350
    }
};

// Product Categories
export const CATEGORIES = {
    SMARTPHONES: 'smartphones',
    LAPTOPS: 'laptops',
    ACCESSORIES: 'accessories',
    COMPONENTS: 'components'
};

// Product Brands
export const BRANDS = {
    APPLE: 'apple',
    SAMSUNG: 'samsung',
    DELL: 'dell',
    LENOVO: 'lenovo',
    GOOGLE: 'google',
    LOGITECH: 'logitech'
};

// Sort Options
export const SORT_OPTIONS = {
    FEATURED: 'featured',
    PRICE_LOW: 'price-low',
    PRICE_HIGH: 'price-high',
    NAME: 'name',
    NEWEST: 'newest',
    RATING: 'rating'
};

// Filter Types
export const FILTER_TYPES = {
    CATEGORY: 'category',
    BRAND: 'brand',
    PRICE: 'price',
    RATING: 'rating',
    FEATURED: 'featured'
};