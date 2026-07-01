import { db } from './mock/mockDatabase.js';

export const reviewRepository = {
    async getAll() {
        try {
            return await db.getReviews();
        } catch (error) {
            throw error;
        }
    },

    async create(reviewData) {
        try {
            return await db.addReview(reviewData);
        } catch (error) {
            throw error;
        }
    }
};
