import { productService } from '../services/productService.js';
import { cartService } from '../services/cartService.js';
import { userService } from '../services/userService.js';

class GlobalStore {
    constructor() {
        this.state = {
            products: [],
            cart: JSON.parse(localStorage.getItem('ph_cart_items')) || [],
            cartTotals: { subtotal: 0, discount: 0, total: 0, appliedCoupon: null },
            appliedCoupon: JSON.parse(localStorage.getItem('ph_applied_coupon')) || null,
            wishlist: [],
            compareList: [],
            recentlyViewed: [],
            orders: [],
            user: null,
            reviews: [],
            
            // Filters
            searchQuery: '',
            selectedCategory: 'all',
            sortBy: 'default',
            
            // Quiz
            quizStep: 0,
            quizAnswers: {},
            quizResult: null,

            // UI Loading States
            loading: {
                products: false,
                quiz: false,
                checkout: false,
                reviews: false,
                profile: false
            }
        };

        this.listeners = [];
        this.recalculateCart();
    }

    // --- State Listener Subscription ---
    subscribe(listener) {
        this.listeners.push(listener);
        // Return unsubscribe function
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    notify() {
        this.listeners.forEach(listener => listener(this.state));
    }

    // --- Actions ---

    // Bootstrap app state
    async init() {
        this.setLoading('products', true);
        try {
            // Load initial datasets from repository/services
            this.state.products = await productService.getStoreProducts();
            this.state.user = await userService.getProfile();
            this.state.wishlist = await userService.getWishlistProducts();
            this.state.compareList = await userService.getCompareProducts();
            this.state.recentlyViewed = await userService.getRecentlyViewedProducts();
            this.state.orders = await userService.getOrderHistory();
            this.state.reviews = await userService.getReviews();
            this.recalculateCart();
        } catch (error) {
            // Error handled inside enterprise architecture
        } finally {
            this.setLoading('products', false);
        }
    }

    setLoading(key, value) {
        this.state.loading[key] = value;
        this.notify();
    }

    // Filter, Search, Sort Products
    async updateFilters({ search, category, sortBy }) {
        this.setLoading('products', true);
        try {
            if (search !== undefined) this.state.searchQuery = search;
            if (category !== undefined) this.state.selectedCategory = category;
            if (sortBy !== undefined) this.state.sortBy = sortBy;

            this.state.products = await productService.getStoreProducts({
                search: this.state.searchQuery,
                category: this.state.selectedCategory,
                sortBy: this.state.sortBy
            });
        } catch (error) {
            // Handled
        } finally {
            this.setLoading('products', false);
        }
    }

    // Cart Management
    addToCart(productId, quantity = 1) {
        const product = this.state.products.find(p => p.id === productId);
        if (!product) return;

        const existing = this.state.cart.find(item => item.id === productId);
        if (existing) {
            existing.quantity += quantity;
        } else {
            this.state.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                category: product.category,
                quantity: quantity
            });
        }

        this.syncCart();
        this.notify();
    }

    removeFromCart(productId) {
        this.state.cart = this.state.cart.filter(item => item.id !== productId);
        this.syncCart();
        this.notify();
    }

    changeQuantity(productId, delta) {
        const item = this.state.cart.find(item => item.id === productId);
        if (!item) return;

        item.quantity += delta;
        if (item.quantity <= 0) {
            this.removeFromCart(productId);
        } else {
            this.syncCart();
            this.notify();
        }
    }

    async applyCoupon(code) {
        this.setLoading('checkout', true);
        try {
            const coupon = await cartService.applyPromoCode(code);
            this.state.appliedCoupon = coupon;
            localStorage.setItem('ph_applied_coupon', JSON.stringify(coupon));
            this.recalculateCart();
            return coupon;
        } catch (error) {
            throw error;
        } finally {
            this.setLoading('checkout', false);
        }
    }

    removeCoupon() {
        this.state.appliedCoupon = null;
        localStorage.removeItem('ph_applied_coupon');
        this.recalculateCart();
    }

    recalculateCart() {
        this.state.cartTotals = cartService.calculateTotals(this.state.cart, this.state.appliedCoupon);
    }

    syncCart() {
        localStorage.setItem('ph_cart_items', JSON.stringify(this.state.cart));
        this.recalculateCart();
    }

    clearCart() {
        this.state.cart = [];
        this.state.appliedCoupon = null;
        localStorage.removeItem('ph_cart_items');
        localStorage.removeItem('ph_applied_coupon');
        this.recalculateCart();
        this.notify();
    }

    // Scent Quiz
    setQuizStep(step) {
        this.state.quizStep = step;
        this.notify();
    }

    setQuizAnswer(key, value) {
        this.state.quizAnswers[key] = value;
    }

    async finishQuiz() {
        this.setLoading('quiz', true);
        try {
            this.state.quizResult = await productService.matchScentQuiz(this.state.quizAnswers);
            this.state.quizStep = 'result';
        } catch (error) {
            // Handled
        } finally {
            this.setLoading('quiz', false);
        }
    }

    resetQuiz() {
        this.state.quizStep = 0;
        this.state.quizAnswers = {};
        this.state.quizResult = null;
        this.notify();
    }

    // Wishlist
    async toggleWishlist(productId) {
        await userService.toggleWishlist(productId);
        this.state.wishlist = await userService.getWishlistProducts();
        this.notify();
    }

    // Compare
    async toggleCompare(productId) {
        await userService.toggleCompare(productId);
        this.state.compareList = await userService.getCompareProducts();
        this.notify();
    }

    // Recently Viewed Tracking
    async viewProduct(productId) {
        await productService.getProductDetails(productId);
        this.state.recentlyViewed = await userService.getRecentlyViewedProducts();
        this.notify();
    }

    // Checkout Order Submission
    async placeOrder(shippingInfo) {
        this.setLoading('checkout', true);
        try {
            const order = await userService.submitOrder(shippingInfo, this.state.cart, this.state.cartTotals);
            this.state.orders = await userService.getOrderHistory();
            this.clearCart();
            return order;
        } catch (error) {
            throw error;
        } finally {
            this.setLoading('checkout', false);
        }
    }

    // Reviews
    async submitReview(reviewData) {
        this.setLoading('reviews', true);
        try {
            await userService.submitReview(reviewData);
            this.state.reviews = await userService.getReviews();
        } catch (error) {
            throw error;
        } finally {
            this.setLoading('reviews', false);
        }
    }

    // User Profile
    async updateProfile(profileData) {
        this.setLoading('profile', true);
        try {
            this.state.user = await userService.updateProfile(profileData);
        } catch (error) {
            throw error;
        } finally {
            this.setLoading('profile', false);
        }
    }
}

export const store = new GlobalStore();
window.store = store; // Expose to window for debugging
