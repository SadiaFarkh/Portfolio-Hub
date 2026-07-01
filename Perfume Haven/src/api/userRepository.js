import { db } from './mock/mockDatabase.js';

export const userRepository = {
    async getProfile() {
        try {
            return await db.getUser();
        } catch (error) {
            throw error;
        }
    },

    async updateProfile(profileData) {
        try {
            return await db.updateUser(profileData);
        } catch (error) {
            throw error;
        }
    },

    async getWishlist() {
        try {
            return await db.getWishlist();
        } catch (error) {
            throw error;
        }
    },

    async toggleWishlist(productId) {
        try {
            return await db.toggleWishlist(productId);
        } catch (error) {
            throw error;
        }
    },

    async getCompareList() {
        try {
            return await db.getCompareList();
        } catch (error) {
            throw error;
        }
    },

    async toggleCompare(productId) {
        try {
            return await db.toggleCompare(productId);
        } catch (error) {
            throw error;
        }
    },

    async getRecentlyViewed() {
        try {
            return await db.getRecentlyViewed();
        } catch (error) {
            throw error;
        }
    },

    async addRecentlyViewed(productId) {
        try {
            return await db.addRecentlyViewed(productId);
        } catch (error) {
            throw error;
        }
    }
};
