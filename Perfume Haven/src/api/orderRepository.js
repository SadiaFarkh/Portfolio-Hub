import { db } from './mock/mockDatabase.js';

export const orderRepository = {
    async getAll() {
        try {
            return await db.getOrders();
        } catch (error) {
            throw error;
        }
    },

    async create(orderData) {
        try {
            return await db.addOrder(orderData);
        } catch (error) {
            throw error;
        }
    },

    async validatePromoCode(code) {
        try {
            return await db.validateCoupon(code);
        } catch (error) {
            throw error;
        }
    }
};
