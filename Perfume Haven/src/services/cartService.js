import { orderRepository } from '../api/orderRepository.js';

export const cartService = {
    // Helper to calculate totals
    calculateTotals(cartItems, appliedCoupon = null) {
        const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        let discount = 0;

        if (appliedCoupon) {
            if (appliedCoupon.type === "percent") {
                discount = subtotal * (appliedCoupon.value / 100);
            } else if (appliedCoupon.type === "fixed") {
                discount = appliedCoupon.value;
            }
        }

        const total = Math.max(0, subtotal - discount);
        return {
            subtotal,
            discount,
            total,
            appliedCoupon
        };
    },

    async applyPromoCode(code) {
        if (!code || code.trim() === '') {
            throw new Error("Promo code cannot be empty.");
        }
        
        const coupon = await orderRepository.validatePromoCode(code);
        if (!coupon) {
            throw new Error("Invalid promo code. Try 'WELCOME10', 'HAVEN15', or 'LUXURY20'.");
        }

        return coupon;
    }
};
