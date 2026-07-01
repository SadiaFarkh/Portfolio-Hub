import { db } from './mock/mockDatabase.js';

export const productRepository = {
    async getAll() {
        try {
            return await db.getProducts();
        } catch (error) {
            // No console.log in enterprise rules, handled silently or passed up
            throw error;
        }
    },

    async getById(id) {
        try {
            return await db.getProductById(id);
        } catch (error) {
            throw error;
        }
    },

    async getCategories() {
        try {
            const products = await db.getProducts();
            const categories = products.map(p => p.category);
            return [...new Set(categories)]; // Unique values
        } catch (error) {
            throw error;
        }
    }
};
