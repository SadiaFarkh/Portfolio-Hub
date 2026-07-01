import { userRepository } from '../api/userRepository.js';
import { orderRepository } from '../api/orderRepository.js';
import { reviewRepository } from '../api/reviewRepository.js';
import { productRepository } from '../api/productRepository.js';

export const userService = {
    async getProfile() {
        return await userRepository.getProfile();
    },

    async updateProfile(profileData) {
        if (!profileData.name || !profileData.email) {
            throw new Error("Name and Email are required.");
        }
        return await userRepository.updateProfile(profileData);
    },

    async getWishlistProducts() {
        const productIds = await userRepository.getWishlist();
        const allProducts = await productRepository.getAll();
        return allProducts.filter(p => productIds.includes(p.id));
    },

    async toggleWishlist(productId) {
        return await userRepository.toggleWishlist(productId);
    },

    async getCompareProducts() {
        const productIds = await userRepository.getCompareList();
        const allProducts = await productRepository.getAll();
        return allProducts.filter(p => productIds.includes(p.id));
    },

    async toggleCompare(productId) {
        return await userRepository.toggleCompare(productId);
    },

    async getRecentlyViewedProducts() {
        const productIds = await userRepository.getRecentlyViewed();
        const allProducts = await productRepository.getAll();
        // Return in the exact order recorded in the recently viewed list
        return productIds
            .map(id => allProducts.find(p => p.id === id))
            .filter(Boolean);
    },

    async submitOrder(orderData, cartItems, cartTotals) {
        if (cartItems.length === 0) {
            throw new Error("Cannot place order with an empty safe.");
        }

        const itemsSummary = cartItems.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        }));

        const finalOrder = {
            customer: {
                name: orderData.name,
                email: orderData.email,
                address: orderData.address,
                city: orderData.city,
                zip: orderData.zip
            },
            items: itemsSummary,
            totals: cartTotals
        };

        return await orderRepository.create(finalOrder);
    },

    async getOrderHistory() {
        return await orderRepository.getAll();
    },

    async submitReview(reviewData) {
        if (!reviewData.name || !reviewData.comment) {
            throw new Error("Name and comment are required to leave a review.");
        }
        return await reviewRepository.create(reviewData);
    },

    async getReviews() {
        return await reviewRepository.getAll();
    }
};
