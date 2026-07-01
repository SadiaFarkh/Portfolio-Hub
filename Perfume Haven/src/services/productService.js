import { productRepository } from '../api/productRepository.js';
import { userRepository } from '../api/userRepository.js';

export const productService = {
    async getStoreProducts({ search = '', category = 'all', sortBy = 'default' } = {}) {
        let products = await productRepository.getAll();

        // 1. Live Search
        if (search.trim() !== '') {
            const query = search.toLowerCase().trim();
            products = products.filter(p => 
                p.name.toLowerCase().includes(query) || 
                p.category.toLowerCase().includes(query) || 
                p.tags.some(t => t.toLowerCase().includes(query)) ||
                p.description.toLowerCase().includes(query)
            );
        }

        // 2. Category Filter
        if (category !== 'all') {
            products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
        }

        // 3. Sorting
        if (sortBy === 'price-asc') {
            products.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-desc') {
            products.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'rating') {
            products.sort((a, b) => b.rating - a.rating);
        }

        return products;
    },

    async getProductDetails(productId) {
        const product = await productRepository.getById(productId);
        if (product) {
            // Business logic: Track in recently viewed
            await userRepository.addRecentlyViewed(productId);
        }
        return product;
    },

    async matchScentQuiz(answers) {
        const products = await productRepository.getAll();
        
        const vibe = answers.vibe;
        const getaway = answers.getaway;
        const strength = answers.strength;
        
        let matchedId = 1; // Default Oud Royale

        if (vibe === 'fresh') {
            matchedId = 2; // Citrus Breeze
        } else if (vibe === 'elegant') {
            matchedId = 3; // Rose Amour
        } else if (vibe === 'warm') {
            matchedId = 4; // Midnight Amber
        } else if (vibe === 'mysterious') {
            matchedId = 1; // Oud Royale
        }

        // Secondary adjustments for getaways
        if (getaway === 'coast' && matchedId !== 2) {
            matchedId = 2; // Citrus Breeze matches ocean
        } else if (getaway === 'garden' && matchedId === 1) {
            matchedId = 3; // Garden pushes mysterious oud towards rose
        } else if (getaway === 'desert' && matchedId === 2) {
            matchedId = 4; // Desert pushes citrus towards amber
        } else if (getaway === 'forest' && matchedId === 3) {
            matchedId = 6; // Forest pushes rose floral towards Santal Silk woody
        }

        // Return matched perfume
        return products.find(p => p.id === matchedId) || products[0];
    }
};
