// ========================================================
// MOCK DATABASE LAYER (SIMULATING REMOTE DATABASE/STORAGE)
// ========================================================

const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: "Oud Royale",
        price: 185.00,
        image: "assets/oud_royale.jpg",
        category: "Woody",
        tags: ["Exotic Oud", "Smoky Wood", "Best Seller"],
        description: "An opulent fragrance featuring rare, resinous agarwood, blended with warm amber, sweet saffron, and deep woody notes. Rich, mysterious, and deeply captivating.",
        topNotes: "Saffron, Nutmeg, Lavender",
        middleNotes: "Agarwood (Oud), Patchouli, Leather",
        baseNotes: "Sandalwood, Amber, Musk",
        longevity: 95,
        rating: 4.9,
        reviewsCount: 42,
        reason: "For your love of mystery and deep, woody complexities. Oud Royale envelops you in a dark, majestic warmth that makes an unforgettable impression."
    },
    {
        id: 2,
        name: "Citrus Breeze",
        price: 145.00,
        image: "assets/citrus_breeze.jpg",
        category: "Citrus",
        tags: ["Sparkling Citrus", "Fresh Ocean", "Day Wear"],
        description: "A bright, invigorating burst of Italian bergamot, zesty Sicilian lemon, and crisp sea salt, layered over a soft base of white musk and driftwood. Clean and energizing.",
        topNotes: "Bergamot, Lemon, Lime, Sea Salt",
        middleNotes: "Jasmine, Basil, Rosemary",
        baseNotes: "White Musk, Driftwood, Oakmoss",
        longevity: 72,
        rating: 4.7,
        reviewsCount: 28,
        reason: "For your preference for clean, crisp, and fresh environments. Citrus Breeze transports you to the sun-soaked Mediterranean coast with bright, sparkling energy."
    },
    {
        id: 3,
        name: "Rose Amour",
        price: 160.00,
        image: "assets/rose_amour.jpg",
        category: "Floral",
        tags: ["Romantic Rose", "Velvet Musk", "Signature"],
        description: "A modern, romantic floral masterpiece centered around velvety Damask rose, accented by hints of pink pepper, sweet lychee, and a soft base of cashmeran and powdery musk.",
        topNotes: "Pink Pepper, Lychee, Pear",
        middleNotes: "Damask Rose, Peony, Jasmine",
        baseNotes: "Cashmeran, Amber, Vanilla",
        longevity: 82,
        rating: 4.8,
        reviewsCount: 31,
        reason: "For your appreciation of classic elegance and romantic floral gardens. Rose Amour wraps you in soft, velvety petals with a modern, sophisticated twist."
    },
    {
        id: 4,
        name: "Midnight Amber",
        price: 175.00,
        image: "assets/midnight_amber.jpg",
        category: "Amber",
        tags: ["Warm Amber", "Sensual Spice", "Night Out"],
        description: "A warm, sensual blend of dark amber, Madagascar vanilla, and exotic spices, enriched by labdanum and benzoin. Intimate, seductive, and deeply cozy.",
        topNotes: "Cinnamon, Cardamom, Bergamot",
        middleNotes: "Labdanum, Benzoin, Honey",
        baseNotes: "Amber, Vanilla, Tonka Bean, Sandalwood",
        longevity: 90,
        rating: 4.9,
        reviewsCount: 37,
        reason: "For your desire for warmth, intimacy, and sweet spices. Midnight Amber creates a glowing, seductive aura that lingers close to the skin for hours."
    },
    {
        id: 5,
        name: "Neroli Bliss",
        price: 155.00,
        image: "assets/neroli_bliss.jpg",
        category: "Citrus",
        tags: ["White Floral", "Calming Citrus", "New"],
        description: "A tranquil scent capturing the essence of fresh orange blossoms at dawn. Sparkling neroli is paired with honeyed petitgrain and a base of clean white amber.",
        topNotes: "Neroli, Petitgrain, Sweet Orange",
        middleNotes: "Orange Blossom, Jasmine, Lavender",
        baseNotes: "White Amber, Cedarwood, Musk",
        longevity: 78,
        rating: 4.6,
        reviewsCount: 15,
        reason: "For your love of clean orange blossoms and delicate light citrus notes. Neroli Bliss is an airy, bright retreat into fresh floral gardens."
    },
    {
        id: 6,
        name: "Santal Silk",
        price: 190.00,
        image: "assets/santal_silk.jpg",
        category: "Woody",
        tags: ["Sandalwood", "Creamy Leather", "Aromatic"],
        description: "A smooth, second-skin fragrance where creamy Australian sandalwood is wrapped in powdery iris, dark violet leaves, and a soft backdrop of clean suede.",
        topNotes: "Cardamom, Violet Leaves, Papyrus",
        middleNotes: "Iris, Sandalwood, Leather, Cedar",
        baseNotes: "Amber, Musk, Suede",
        longevity: 88,
        rating: 4.8,
        reviewsCount: 22,
        reason: "For your preference for sophisticated, creamy wood, and clean suede. Santal Silk is an ultra-premium skin scent that radiates modern elegance."
    },
    {
        id: 7,
        name: "Jasmine Dream",
        price: 165.00,
        image: "assets/jasmine_dream.jpg",
        category: "Floral",
        tags: ["Night Jasmine", "Sensual Petals", "Elegant"],
        description: "A dreamy, hypnotic night-blooming jasmine perfume, accented with sweet tuberose, wet green leaves, and resting on a subtle, creamy base of Madagascar vanilla.",
        topNotes: "Green Leaves, Tuberose, Pear",
        middleNotes: "Night Jasmine, Honeysuckle, Lily",
        baseNotes: "Vanilla, Sandalwood, Cashmere Musk",
        longevity: 80,
        rating: 4.7,
        reviewsCount: 19,
        reason: "For your affinity for sweet, narcotic florals and nighttime gardens. Jasmine Dream leaves a lush, elegant trail of wild blossoms."
    },
    {
        id: 8,
        name: "Vanilla Woods",
        price: 170.00,
        image: "assets/vanilla_woods.jpg",
        category: "Amber",
        tags: ["Smoky Vanilla", "Warm Cedar", "Cozy"],
        description: "A cozy and warm blend of woody Virginian cedar and rich Madagascar vanilla, spiked with a hint of dark rum and toasted cacao pods. Sophisticated sweetness.",
        topNotes: "Dark Rum, Cacao Pods, Bergamot",
        middleNotes: "Vanilla Orchid, Jasmine, Amber",
        baseNotes: "Cedarwood, Madagascar Vanilla, Patchouli",
        longevity: 86,
        rating: 4.8,
        reviewsCount: 26,
        reason: "For your desire for cozy woodiness combined with rich, mature sweetness. Vanilla Woods is a comforting, warm embrace for cooler evenings."
    }
];

const DEFAULT_REVIEWS = [
    {
        id: 101,
        name: "Eleanora Vance",
        perfume: "Oud Royale",
        rating: 5,
        comment: "This is the most hypnotic oud fragrance I've ever experienced. It changes beautifully over the hours, opening with spice and settling into a deep, luxurious wood. I get compliments every time I wear it.",
        date: "June 14, 2026"
    },
    {
        id: 102,
        name: "Julian Brooks",
        perfume: "Citrus Breeze",
        rating: 5,
        comment: "Extremely fresh and energetic without smelling like soap. The sea salt note is genius—it makes the bergamot sparkle. It's my absolute summer signature.",
        date: "May 28, 2026"
    },
    {
        id: 103,
        name: "Sophia Martinez",
        perfume: "Rose Amour",
        rating: 4,
        comment: "A beautiful, fresh rose scent. It's not heavy or old-fashioned; the lychee adds a youthful sweetness that is simply intoxicating. I only wish it lasted slightly longer on my skin.",
        date: "April 02, 2026"
    }
];

const DEFAULT_COUPONS = {
    "HAVEN15": { code: "HAVEN15", type: "percent", value: 15, label: "VIP Season Discount (15%)" },
    "LUXURY20": { code: "LUXURY20", type: "percent", value: 20, label: "Exclusive Grand Opening (20%)" },
    "WELCOME10": { code: "WELCOME10", type: "percent", value: 10, label: "Welcome Scent List (10%)" }
};

const DEFAULT_USER = {
    name: "Alexander Wright",
    email: "alexander.wright@client.haven",
    phone: "+1 (555) 732-8889",
    tier: "Platinum VIP Patron",
    avatar: `<svg viewBox="0 0 100 100" class="user-avatar-svg"><rect width="100" height="100" fill="#1C1917"/><text x="50" y="58" font-family="Playfair Display" font-size="28" fill="#CA8A04" text-anchor="middle">AW</text></svg>`,
    joined: "May 2024",
    shippingAddress: {
        address: "742 Evergreen Terrace",
        city: "New York",
        zip: "10001",
        country: "United States"
    }
};

// Simulated Database class
class MockDatabase {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem('ph_products')) {
            localStorage.setItem('ph_products', JSON.stringify(DEFAULT_PRODUCTS));
        }
        if (!localStorage.getItem('ph_reviews')) {
            localStorage.setItem('ph_reviews', JSON.stringify(DEFAULT_REVIEWS));
        }
        if (!localStorage.getItem('ph_orders')) {
            localStorage.setItem('ph_orders', JSON.stringify([]));
        }
        if (!localStorage.getItem('ph_user')) {
            localStorage.setItem('ph_user', JSON.stringify(DEFAULT_USER));
        }
        if (!localStorage.getItem('ph_wishlist')) {
            localStorage.setItem('ph_wishlist', JSON.stringify([]));
        }
        if (!localStorage.getItem('ph_compare')) {
            localStorage.setItem('ph_compare', JSON.stringify([]));
        }
        if (!localStorage.getItem('ph_recently_viewed')) {
            localStorage.setItem('ph_recently_viewed', JSON.stringify([]));
        }
    }

    // Helper for fake network latency (200ms - 500ms)
    async latency() {
        const ms = Math.floor(Math.random() * 300) + 200;
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Products Table
    async getProducts() {
        await this.latency();
        return JSON.parse(localStorage.getItem('ph_products'));
    }

    async getProductById(id) {
        await this.latency();
        const products = JSON.parse(localStorage.getItem('ph_products'));
        return products.find(p => p.id === parseInt(id));
    }

    // Reviews Table
    async getReviews() {
        await this.latency();
        return JSON.parse(localStorage.getItem('ph_reviews'));
    }

    async addReview(review) {
        await this.latency();
        const reviews = JSON.parse(localStorage.getItem('ph_reviews'));
        review.id = Date.now();
        review.date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' });
        reviews.unshift(review);
        localStorage.setItem('ph_reviews', JSON.stringify(reviews));
        return review;
    }

    // Orders Table
    async getOrders() {
        await this.latency();
        return JSON.parse(localStorage.getItem('ph_orders'));
    }

    async addOrder(order) {
        await this.latency();
        const orders = JSON.parse(localStorage.getItem('ph_orders'));
        order.id = `PH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        order.date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' });
        order.status = "Preparing for shipment";
        orders.unshift(order);
        localStorage.setItem('ph_orders', JSON.stringify(orders));
        return order;
    }

    // Wishlist Table
    async getWishlist() {
        await this.latency();
        return JSON.parse(localStorage.getItem('ph_wishlist'));
    }

    async toggleWishlist(productId) {
        await this.latency();
        const id = parseInt(productId);
        let wishlist = JSON.parse(localStorage.getItem('ph_wishlist'));
        const index = wishlist.indexOf(id);
        if (index > -1) {
            wishlist.splice(index, 1);
        } else {
            wishlist.push(id);
        }
        localStorage.setItem('ph_wishlist', JSON.stringify(wishlist));
        return wishlist;
    }

    // Compare Table
    async getCompareList() {
        await this.latency();
        return JSON.parse(localStorage.getItem('ph_compare'));
    }

    async toggleCompare(productId) {
        await this.latency();
        const id = parseInt(productId);
        let compare = JSON.parse(localStorage.getItem('ph_compare'));
        const index = compare.indexOf(id);
        if (index > -1) {
            compare.splice(index, 1);
        } else {
            if (compare.length >= 3) {
                throw new Error("You can compare up to 3 fragrances at a time.");
            }
            compare.push(id);
        }
        localStorage.setItem('ph_compare', JSON.stringify(compare));
        return compare;
    }

    // Recently Viewed Table
    async getRecentlyViewed() {
        await this.latency();
        return JSON.parse(localStorage.getItem('ph_recently_viewed'));
    }

    async addRecentlyViewed(productId) {
        await this.latency();
        const id = parseInt(productId);
        let recently = JSON.parse(localStorage.getItem('ph_recently_viewed'));
        // Remove duplicate if exists
        recently = recently.filter(item => item !== id);
        // Prepend to list
        recently.unshift(id);
        // Keep max 5 items
        if (recently.length > 5) recently.pop();
        localStorage.setItem('ph_recently_viewed', JSON.stringify(recently));
        return recently;
    }

    // Coupons Table
    async validateCoupon(code) {
        await this.latency();
        const cleanedCode = code.trim().toUpperCase();
        return DEFAULT_COUPONS[cleanedCode] || null;
    }

    // User Table
    async getUser() {
        await this.latency();
        return JSON.parse(localStorage.getItem('ph_user'));
    }

    async updateUser(profileData) {
        await this.latency();
        localStorage.setItem('ph_user', JSON.stringify(profileData));
        return profileData;
    }
}

export const db = new MockDatabase();
