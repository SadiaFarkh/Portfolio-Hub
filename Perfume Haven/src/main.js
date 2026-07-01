// ========================================================
// PERFUME HAVEN FRONTEND CENTRAL APPLICATION BOOTSTRAPPER
// ========================================================

import { store } from './contexts/stateProvider.js';
import { useTheme } from './hooks/useTheme.js';
import { useOffline } from './hooks/useOffline.js';
import { useInfiniteScroll } from './hooks/useInfiniteScroll.js';

// --- Global UI Listeners & Init ---
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initial State Fetch
    await store.init();
    
    // 2. Subscribe render loop to store updates
    store.subscribe(renderUI);
    
    // 3. Initial Static UI bindings (events that only need to be bound once)
    setupNavbarEvents();
    setupHeroSlider();
    setupLiveSearch();
    setupQuizEvents();
    setupCompareDrawerEvents();
    setupCartDrawerEvents();
    setupPortalTabsEvents();
    setupReviewsFormEvents();
    setupCheckoutFlowEvents();
    setupExtraPremiumFeaturesEvents();
    
    // 4. Initial Render
    renderUI(store.state);
});

// ========================================================
// --- RENDER PIPELINE (SUBSCRIBED TO STORE CHANGES) ---
// ========================================================
function renderUI(state) {
    // A. Navbar Badges
    const badge = document.getElementById('cart-count');
    const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    if (badge) {
        badge.innerText = totalQty;
        badge.style.display = totalQty > 0 ? 'flex' : 'none';
    }

    // B. Product Listing Section
    renderProductGrid(state);

    // C. Cart Drawer Listing
    renderCartDrawer(state);

    // D. Scent Quiz Progress
    renderQuizStep(state);

    // E. VIP Portal Tab Panes
    renderVIPPortal(state);

    // F. Compare Drawer
    renderCompareDrawer(state);

    // G. Client Testimonials Reviews
    renderTestimonials(state);

    // Re-initialize dynamic Lucide SVG elements
    lucide.createIcons();
}

// ========================================================
// --- navbar sticky scroll & mega menu filters ---
// ========================================================
function setupNavbarEvents() {
    const navbar = document.getElementById('main-navbar');
    const announcement = document.getElementById('announcement-bar');
    const announceClose = document.getElementById('announcement-close-btn');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuCloseBtn = document.getElementById('mobile-menu-close-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    // Theme Toggle Handler
    const { toggleTheme } = useTheme('dark');
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const nextTheme = toggleTheme();
            showToast(`Theme switched to ${nextTheme} mode`, nextTheme === 'dark' ? 'moon' : 'sun');
        });
    }

    // Direction Toggle Handler (RTL/LTR support)
    const dirBtn = document.getElementById('dir-toggle-btn');
    if (dirBtn) {
        dirBtn.addEventListener('click', () => {
            const currentDir = document.documentElement.getAttribute('dir') || 'ltr';
            const nextDir = currentDir === 'ltr' ? 'rtl' : 'ltr';
            document.documentElement.setAttribute('dir', nextDir);
            dirBtn.querySelector('span').innerText = nextDir.toUpperCase();
            showToast(`Layout changed to ${nextDir.toUpperCase()}`, 'git-compare');
        });
    }

    // Offline state event handling
    useOffline((online) => {
        if (online) {
            showToast("Connection restored. Syncing boutique...", "wifi");
        } else {
            showToast("Offline mode. Content served from cache.", "wifi-off");
        }
    });

    // Sticky Scroll Logic
    window.addEventListener('scroll', () => {
        const topSpacing = announcement && announcement.style.display !== 'none' ? 40 : 0;
        if (window.scrollY > 20) {
            navbar.style.top = '1rem';
            navbar.classList.add('scrolled');
        } else {
            navbar.style.top = topSpacing > 0 ? '3.5rem' : '1.5rem';
            navbar.classList.remove('scrolled');
        }
    });

    // Close Announcement Bar
    if (announceClose) {
        announceClose.addEventListener('click', () => {
            announcement.style.display = 'none';
            navbar.style.top = '1.5rem';
        });
    }

    // Mega menu filter redirection
    const megaLinks = document.querySelectorAll('.mega-filter-link');
    megaLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const filter = link.getAttribute('data-filter');
            store.updateFilters({ category: filter });
            
            // Sync filter buttons active state in listing section
            const filterBtns = document.querySelectorAll('#shop-categories .filter-btn');
            filterBtns.forEach(btn => {
                if (btn.getAttribute('data-filter') === filter) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
        });
    });

    // Category Slider Action from Hero slide
    document.querySelectorAll('.filter-category-action').forEach(el => {
        el.addEventListener('click', () => {
            const category = el.getAttribute('data-category');
            store.updateFilters({ category });
        });
    });

    // Mobile nav trigger
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.add('active'));
    }
    if (mobileMenuCloseBtn) {
        mobileMenuCloseBtn.addEventListener('click', () => mobileMenu.classList.remove('active'));
    }
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => mobileMenu.classList.remove('active'));
    });

    // Logo click reset
    document.getElementById('nav-logo').addEventListener('click', (e) => {
        e.preventDefault();
        store.updateFilters({ search: '', category: 'all', sortBy: 'default' });
        // Reset sorting selects
        document.getElementById('sort-select').value = 'default';
        document.querySelectorAll('#shop-categories .filter-btn').forEach((btn, idx) => {
            if (idx === 0) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ========================================================
// --- HERO SLIDER ---
// ========================================================
function setupHeroSlider() {
    const dots = document.querySelectorAll('.slider-dot');
    const slides = document.querySelectorAll('.hero-slide');

    if (dots.length === 0) return;

    const activateSlide = (slideNum) => {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        const targetSlide = document.querySelector(`.hero-slide[data-slide="${slideNum}"]`);
        const targetDot = document.querySelector(`.slider-dot[data-slide="${slideNum}"]`);

        if (targetSlide) targetSlide.classList.add('active');
        if (targetDot) targetDot.classList.add('active');
    };

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const slideNum = dot.getAttribute('data-slide');
            activateSlide(slideNum);
        });
    });

    // Slide Quick Add CTAs
    document.querySelectorAll('.btn-quick-add').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute('data-id'));
            store.addToCart(id);
        });
    });

    // Auto rotation every 8 seconds
    let curSlide = 1;
    setInterval(() => {
        curSlide = curSlide === 1 ? 2 : 1;
        activateSlide(curSlide);
    }, 8000);
}

// ========================================================
// --- LIVE SEARCH OVERLAY ---
// ========================================================
function setupLiveSearch() {
    const searchToggle = document.getElementById('search-toggle-btn');
    const searchPanel = document.getElementById('live-search-panel');
    const searchInput = document.getElementById('live-search-input');
    const searchClear = document.getElementById('search-clear-btn');
    const resultsContainer = document.getElementById('live-search-results');

    let selectedIndex = -1;

    if (!searchToggle) return;

    // Toggle search panel
    searchToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        searchPanel.classList.toggle('active');
        if (searchPanel.classList.contains('active')) {
            searchInput.focus();
        }
    });

    // Close panel on outside click
    document.addEventListener('click', (e) => {
        if (!searchPanel.contains(e.target) && e.target !== searchToggle) {
            searchPanel.classList.remove('active');
        }
    });

    const updateHighlight = () => {
        const items = resultsContainer.querySelectorAll('.search-item');
        items.forEach((item, index) => {
            if (index === selectedIndex) {
                item.style.background = 'rgba(202, 138, 4, 0.08)';
                item.style.borderLeft = '3px solid var(--color-cta)';
            } else {
                item.style.background = 'none';
                item.style.borderLeft = 'none';
            }
        });
    };

    searchInput.addEventListener('keydown', (e) => {
        const items = resultsContainer.querySelectorAll('.search-item');
        if (items.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedIndex = (selectedIndex + 1) % items.length;
            updateHighlight();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedIndex = (selectedIndex - 1 + items.length) % items.length;
            updateHighlight();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedIndex >= 0 && selectedIndex < items.length) {
                items[selectedIndex].click();
            }
        }
    });

    // Input matching logic
    searchInput.addEventListener('input', async () => {
        const query = searchInput.value.trim();
        searchClear.style.display = query.length > 0 ? 'block' : 'none';
        selectedIndex = -1;

        if (query.length < 2) {
            resultsContainer.innerHTML = '';
            return;
        }

        // Get matching products (Mock API simulation via Store filter rules)
        const products = store.state.products.filter(p => 
            p.name.toLowerCase().includes(query.toLowerCase()) || 
            p.category.toLowerCase().includes(query.toLowerCase()) || 
            p.tags.some(t => t.toLowerCase().includes(query.toLowerCase()))
        );

        if (products.length === 0) {
            resultsContainer.innerHTML = `<div class="search-no-results">No fragrances match "${query}"</div>`;
            return;
        }

        resultsContainer.innerHTML = '';
        products.forEach(p => {
            const item = document.createElement('div');
            item.className = 'search-item';
            item.innerHTML = `
                <img src="${p.image}" alt="${p.name}" onerror="this.src='assets/hero.jpg';">
                <div class="search-item-info">
                    <span class="search-item-name">${p.name}</span>
                    <span class="search-item-category">${p.category}</span>
                </div>
                <span class="search-item-price">$${p.price.toFixed(2)}</span>
            `;
            
            // View detailed card from search click
            item.addEventListener('click', () => {
                openProductDetailsModal(p.id);
                searchPanel.classList.remove('active');
            });
            resultsContainer.appendChild(item);
        });
    });

    // Clear input
    searchClear.addEventListener('click', () => {
        searchInput.value = '';
        resultsContainer.innerHTML = '';
        searchClear.style.display = 'none';
        selectedIndex = -1;
        searchInput.focus();
    });
}

// ========================================================
// --- PRODUCT GRID RENDERING (PAGINATED & SCROLL OPTIONS) ---
// ========================================================

let currentScrollMode = 'pagination';
let currentPage = 1;
const itemsPerPage = 4;
let infiniteLimit = 4;
let infiniteScrollInstance = null;

function renderProductGrid(state) {
    const grid = document.getElementById('product-grid');
    const breadcrumbActive = document.getElementById('breadcrumb-active');
    const paginationControls = document.getElementById('pagination-controls');
    const paginationInfo = document.getElementById('pagination-info');
    const prevBtn = document.getElementById('pagination-prev-btn');
    const nextBtn = document.getElementById('pagination-next-btn');

    if (!grid) return;

    // Update Breadcrumb Scent category
    if (breadcrumbActive) {
        breadcrumbActive.innerText = state.searchQuery ? `Search: "${state.searchQuery}"` : `${state.selectedCategory} collection`;
    }

    if (state.loading.products) {
        grid.innerHTML = Array(4).fill(0).map(() => `
            <div class="product-card glass-panel shimmer-loading" style="height: 380px; border-radius:16px;"></div>
        `).join('');
        return;
    }

    if (state.products.length === 0) {
        grid.innerHTML = `
            <div class="portal-empty-state" style="grid-column: span 12;">
                <i data-lucide="package-open"></i>
                <h5>No Masterpieces Found</h5>
                <p>We couldn't find any fragrances matching your current criteria.</p>
                <button class="btn btn-secondary" onclick="store.updateFilters({search: '', category: 'all'})">Reset Filters</button>
            </div>
        `;
        if (paginationControls) paginationControls.style.display = 'none';
        lucide.createIcons();
        return;
    }

    // Determine product slice
    let displayProducts = [];
    if (currentScrollMode === 'pagination') {
        const totalPages = Math.ceil(state.products.length / itemsPerPage);
        if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;
        
        displayProducts = state.products.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
        
        if (paginationControls) {
            paginationControls.style.display = 'flex';
            if (paginationInfo) paginationInfo.innerText = `Page ${currentPage} of ${totalPages || 1}`;
            if (prevBtn) prevBtn.disabled = (currentPage === 1);
            if (nextBtn) nextBtn.disabled = (currentPage === totalPages || totalPages === 0);
        }
    } else {
        displayProducts = state.products.slice(0, infiniteLimit);
        if (paginationControls) paginationControls.style.display = 'none';
    }

    grid.innerHTML = '';
    displayProducts.forEach(p => {
        const isWish = state.wishlist.some(item => item.id === p.id);
        const isCompare = state.compareList.some(item => item.id === p.id);
        
        const card = document.createElement('div');
        card.className = 'product-card glass-panel animate-fade-in';
        card.innerHTML = `
            <div class="product-image-container">
                <div class="product-tags">
                    ${p.tags.map(t => `<span class="product-tag">${t}</span>`).join('')}
                </div>
                <div class="card-actions-top-right">
                    <button class="btn-card-action wishlist-toggle-btn ${isWish ? 'active' : ''}" data-id="${p.id}" aria-label="Toggle wishlist">
                        <i data-lucide="heart" fill="${isWish ? '#ef4444' : 'none'}"></i>
                    </button>
                    <button class="btn-card-action compare-toggle-btn ${isCompare ? 'active-compare' : ''}" data-id="${p.id}" aria-label="Toggle compare">
                        <i data-lucide="git-compare"></i>
                    </button>
                </div>
                <img src="${p.image}" alt="${p.name}" class="product-image" loading="lazy" onerror="this.src='assets/hero.jpg';">
            </div>
            <div class="product-info">
                <div class="product-meta">
                    <span class="product-rating"><i data-lucide="star"></i> <span>${p.rating} (${p.reviewsCount})</span></span>
                    <span class="product-category">${p.category}</span>
                </div>
                <h3 class="product-title">${p.name}</h3>
                <p class="product-desc">${p.description}</p>
                <div class="card-footer">
                    <span class="product-price">$${p.price.toFixed(2)}</span>
                </div>
                <button class="product-btn-add" data-id="${p.id}"><i data-lucide="shopping-bag"></i> Add to Cart</button>
            </div>
        `;

        // Card Click opens Quick View Detail Modal
        card.addEventListener('click', (e) => {
            if (e.target.closest('.product-btn-add')) {
                const id = parseInt(e.target.closest('.product-btn-add').getAttribute('data-id'));
                store.addToCart(id);
                showToast(`${p.name} added to your vault safe.`, "check");
                // Open cart drawer
                document.getElementById('cart-drawer').classList.add('active');
                document.getElementById('cart-drawer-overlay').classList.add('active');
                return;
            }
            if (e.target.closest('.wishlist-toggle-btn')) {
                const id = parseInt(e.target.closest('.wishlist-toggle-btn').getAttribute('data-id'));
                store.toggleWishlist(id);
                return;
            }
            if (e.target.closest('.compare-toggle-btn')) {
                const id = parseInt(e.target.closest('.compare-toggle-btn').getAttribute('data-id'));
                store.toggleCompare(id).catch(err => alert(err.message));
                return;
            }
            
            // Otherwise, open details modal and record view
            openProductDetailsModal(p.id);
        });

        grid.appendChild(card);
    });

    // Static Setup of Controls (Category filters click)
    setupCategoryControlsOnce();
}

let isControlsSetup = false;
function setupCategoryControlsOnce() {
    if (isControlsSetup) return;
    isControlsSetup = true;

    // Filter Buttons
    const filterBtns = document.querySelectorAll('#shop-categories .filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.getAttribute('data-filter');
            // Reset to page 1 on filter
            currentPage = 1;
            infiniteLimit = 4;
            store.updateFilters({ category });
        });
    });

    // Sort Selector
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            // Reset page on sort
            currentPage = 1;
            infiniteLimit = 4;
            store.updateFilters({ sortBy: e.target.value });
        });
    }

    // Call pagination bindings
    setupPaginationEvents();
}

function setupPaginationEvents() {
    const prevBtn = document.getElementById('pagination-prev-btn');
    const nextBtn = document.getElementById('pagination-next-btn');
    const modeSelect = document.getElementById('layout-mode-select');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderUI(store.state);
                document.getElementById('collection').scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const totalPages = Math.ceil(store.state.products.length / itemsPerPage);
            if (currentPage < totalPages) {
                currentPage++;
                renderUI(store.state);
                document.getElementById('collection').scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // Toggle scroll layout mode (Pagination vs Infinite Scroll)
    if (modeSelect) {
        const btns = modeSelect.querySelectorAll('.scroll-mode-btn');
        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                btns.forEach(b => {
                    b.classList.remove('active');
                    b.style.background = 'none';
                    b.style.color = 'var(--text-muted)';
                });
                btn.classList.add('active');
                btn.style.background = 'var(--color-cta)';
                btn.style.color = '#ffffff';

                currentScrollMode = btn.getAttribute('data-mode');
                currentPage = 1;
                infiniteLimit = 4;

                if (currentScrollMode === 'infinite') {
                    if (infiniteScrollInstance) {
                        infiniteScrollInstance.resume();
                    } else {
                        infiniteScrollInstance = useInfiniteScroll(() => {
                            const totalProducts = store.state.products.length;
                            if (infiniteLimit < totalProducts) {
                                infiniteLimit += 4;
                                renderUI(store.state);
                            }
                        });
                        infiniteScrollInstance.start();
                    }
                } else {
                    if (infiniteScrollInstance) {
                        infiniteScrollInstance.pause();
                    }
                }

                renderUI(store.state);
            });
        });
    }
}

// ========================================================
// --- PRODUCT DETAILS MODAL (QUICK VIEW) ---
// ========================================================
async function openProductDetailsModal(productId) {
    // Record view in recently viewed database/store
    await store.viewProduct(productId);
    
    const product = store.state.products.find(p => p.id === productId);
    if (!product) return;

    const overlay = document.getElementById('product-modal-overlay');
    const detailsContainer = document.getElementById('modal-product-details');

    detailsContainer.innerHTML = `
        <div class="modal-product-visual">
            <div class="modal-main-image-wrapper" id="modal-main-img-zoom">
                <img src="${product.image}" alt="${product.name}" id="modal-details-main-img" onerror="this.src='assets/hero.jpg';">
            </div>
            <!-- Mock Gallery images -->
            <div class="modal-image-gallery">
                <div class="gallery-thumb active" data-src="${product.image}">
                    <img src="${product.image}" alt="Primary view" onerror="this.src='assets/hero.jpg';">
                </div>
                <div class="gallery-thumb" data-src="assets/hero.jpg">
                    <img src="assets/hero.jpg" alt="Lifestyle view 1">
                </div>
                <div class="gallery-thumb" data-src="${product.image}">
                    <img src="${product.image}" alt="Closer detail" style="transform: scale(1.3); object-fit: cover;">
                </div>
                <div class="gallery-thumb" data-src="assets/hero.jpg">
                    <img src="assets/hero.jpg" alt="Lifestyle view 2" style="filter: brightness(0.7)">
                </div>
            </div>
        </div>
        <div class="modal-product-info">
            <span class="modal-perfume-tag">${product.category} Collection</span>
            <h3>${product.name}</h3>
            <div class="modal-product-rating">
                <div class="review-stars">
                    ${Array(Math.floor(product.rating)).fill('<i data-lucide="star"></i>').join('')}
                </div>
                <span>${product.rating} (${product.reviewsCount} reviews)</span>
            </div>
            <div class="modal-product-price">$${product.price.toFixed(2)}</div>
            <p class="modal-product-desc">${product.description}</p>
            
            <div class="fragrance-pyramid">
                <h5>Fragrance Pyramid</h5>
                <div class="pyramid-levels">
                    <div class="pyramid-level">
                        <span class="level-name">Top Notes:</span>
                        <span class="level-val">${product.topNotes}</span>
                    </div>
                    <div class="pyramid-level">
                        <span class="level-name">Heart Notes:</span>
                        <span class="level-val">${product.middleNotes}</span>
                    </div>
                    <div class="pyramid-level">
                        <span class="level-name">Base Notes:</span>
                        <span class="level-val">${product.baseNotes}</span>
                    </div>
                </div>
            </div>

            <div class="longevity-meter">
                <h5>Fragrance Longevity</h5>
                <div class="longevity-bar">
                    <div class="longevity-fill" id="modal-longevity-fill"></div>
                </div>
                <div class="longevity-labels">
                    <span>Subtle (2-4 hrs)</span>
                    <span>Moderate (6-8 hrs)</span>
                    <span>Eternal (12-24+ hrs)</span>
                </div>
            </div>

            <div class="modal-actions">
                <button class="btn btn-primary" id="modal-add-to-cart-action" data-id="${product.id}">Add to Safe</button>
            </div>
        </div>
    `;

    overlay.classList.add('active');
    lucide.createIcons();

    // Trigger longevity progress transition
    setTimeout(() => {
        const fill = document.getElementById('modal-longevity-fill');
        if (fill) fill.style.width = `${product.longevity}%`;
    }, 150);

    // Setup Gallery Thumbnail Swapping
    const mainImg = document.getElementById('modal-details-main-img');
    const thumbs = document.querySelectorAll('.gallery-thumb');
    thumbs.forEach(thumb => {
        thumb.addEventListener('click', () => {
            thumbs.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
            mainImg.src = thumb.getAttribute('data-src');
        });
    });

    // Setup Premium Zoom Feature
    const zoomWrapper = document.getElementById('modal-main-img-zoom');
    zoomWrapper.addEventListener('mousemove', (e) => {
        const rect = zoomWrapper.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        mainImg.style.transformOrigin = `${x}% ${y}%`;
        mainImg.style.transform = 'scale(1.8)';
    });

    zoomWrapper.addEventListener('mouseleave', () => {
        mainImg.style.transform = 'scale(1)';
        mainImg.style.transformOrigin = 'center center';
    });

    // Add to Cart inside modal
    document.getElementById('modal-add-to-cart-action').addEventListener('click', () => {
        store.addToCart(product.id);
        overlay.classList.remove('active');
        showToast(`${product.name} added to your vault safe.`, "check");
        // Open cart drawer
        document.getElementById('cart-drawer').classList.add('active');
        document.getElementById('cart-drawer-overlay').classList.add('active');
    });
}

// Modal Closers
function setupModalClosers() {
    const overlays = document.querySelectorAll('.modal-overlay');
    overlays.forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay || e.target.closest('.modal-close')) {
                overlay.classList.remove('active');
            }
        });
    });
}

// ========================================================
// --- PERSISTENT CART DRAWER & COUPON UI ---
// ========================================================
function renderCartDrawer(state) {
    const container = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const discountEl = document.getElementById('cart-discount');
    const grandTotalEl = document.getElementById('cart-grand-total');
    const discountRow = document.getElementById('cart-discount-row');
    const couponBadge = document.getElementById('applied-coupon-badge');
    const cartCountDrawer = document.getElementById('cart-drawer-count');

    if (!container) return;

    if (cartCountDrawer) cartCountDrawer.innerText = state.cart.reduce((s, i) => s + i.quantity, 0);

    if (state.cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-message">
                <i data-lucide="shopping-bag" class="empty-cart-icon"></i>
                <p>Your safe is currently empty.</p>
                <button class="btn btn-secondary" onclick="document.getElementById('cart-close-btn').click();">Explore Masterpieces</button>
            </div>
        `;
        subtotalEl.innerText = "$0.00";
        if (discountRow) discountRow.style.display = 'none';
        grandTotalEl.innerText = "$0.00";
        if (couponBadge) couponBadge.style.display = 'none';
        return;
    }

    container.innerHTML = '';
    state.cart.forEach(item => {
        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item';
        itemRow.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}" onerror="this.src='assets/hero.jpg';">
            </div>
            <div class="cart-item-details">
                <div>
                    <h4 class="cart-item-name">${item.name}</h4>
                    <span class="cart-item-price">$${item.price.toFixed(2)}</span>
                </div>
                <div class="cart-item-qty">
                    <button class="qty-btn minus-btn" data-id="${item.id}">-</button>
                    <span class="qty-val">${item.quantity}</span>
                    <button class="qty-btn plus-btn" data-id="${item.id}">+</button>
                </div>
            </div>
            <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">
                <i data-lucide="trash-2"></i>
            </button>
        `;

        // Cart Drawer Adjust events
        itemRow.querySelector('.minus-btn').addEventListener('click', () => store.changeQuantity(item.id, -1));
        itemRow.querySelector('.plus-btn').addEventListener('click', () => store.changeQuantity(item.id, 1));
        itemRow.querySelector('.cart-item-remove').addEventListener('click', () => {
            store.removeFromCart(item.id);
        });

        container.appendChild(itemRow);
    });

    // Totals rendering
    const { subtotal, discount, total, appliedCoupon } = state.cartTotals;
    subtotalEl.innerText = `$${subtotal.toFixed(2)}`;
    
    if (appliedCoupon) {
        if (discountRow) discountRow.style.display = 'flex';
        discountEl.innerText = `-$${discount.toFixed(2)}`;
        grandTotalEl.innerText = `$${total.toFixed(2)}`;
        
        if (couponBadge) {
            couponBadge.style.display = 'flex';
            couponBadge.innerHTML = `
                <span>Applied: <strong class="coupon-badge">${appliedCoupon.code}</strong> (${appliedCoupon.value}%)</span>
                <button class="coupon-remove-btn" id="remove-coupon-btn">Remove</button>
            `;
            document.getElementById('remove-coupon-btn').addEventListener('click', () => store.removeCoupon());
        }
    } else {
        if (discountRow) discountRow.style.display = 'none';
        grandTotalEl.innerText = `$${subtotal.toFixed(2)}`;
        if (couponBadge) couponBadge.style.display = 'none';
    }
}

function setupCartDrawerEvents() {
    const toggleBtn = document.getElementById('cart-toggle-btn');
    const closeBtn = document.getElementById('cart-close-btn');
    const overlay = document.getElementById('cart-drawer-overlay');
    const drawer = document.getElementById('cart-drawer');
    const applyCouponBtn = document.getElementById('apply-coupon-btn');
    const couponInput = document.getElementById('cart-coupon-input');

    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', () => {
        drawer.classList.add('active');
        overlay.classList.add('active');
    });

    const closeCart = () => {
        drawer.classList.remove('active');
        overlay.classList.remove('active');
    };

    closeBtn.addEventListener('click', closeCart);
    overlay.addEventListener('click', closeCart);

    // Apply Coupon
    applyCouponBtn.addEventListener('click', async () => {
        const code = couponInput.value.trim();
        try {
            await store.applyCoupon(code);
            showToast(`Promo code '${code.toUpperCase()}' applied successfully!`, "check");
            couponInput.value = '';
        } catch (error) {
            showToast(error.message, "alert-circle");
        }
    });
}

// ========================================================
// --- INTERACTIVE SCENT FINDER QUIZ ---
// ========================================================
function renderQuizStep(state) {
    const steps = document.querySelectorAll('.quiz-step');
    steps.forEach(step => step.classList.remove('active'));

    const activeStepEl = document.getElementById(`quiz-step-${state.quizStep}`);
    if (activeStepEl) activeStepEl.classList.add('active');

    // Render results pane
    if (state.quizStep === 'result' && state.quizResult) {
        const p = state.quizResult;
        document.getElementById('result-perfume-img').src = p.image;
        document.getElementById('result-perfume-name').innerText = p.name;
        document.getElementById('result-perfume-reason').innerText = p.reason;
        document.getElementById('result-perfume-price').innerText = `$${p.price.toFixed(2)}`;

        const notes = p.topNotes.split(', ');
        document.getElementById('result-note-1').innerText = `Top: ${notes[0]}`;
        document.getElementById('result-note-2').innerText = `Heart: ${p.middleNotes.split(', ')[0]}`;
        document.getElementById('result-note-3').innerText = `Base: ${p.baseNotes.split(', ')[0]}`;
    }
}

function setupQuizEvents() {
    const startBtn = document.getElementById('start-quiz-btn');
    const optionCards = document.querySelectorAll('.quiz-option-card');
    const prev2 = document.getElementById('prev-step-2');
    const prev3 = document.getElementById('prev-step-3');
    const restartBtn = document.getElementById('restart-quiz-btn');

    if (!startBtn) return;

    startBtn.addEventListener('click', () => store.setQuizStep(1));
    prev2.addEventListener('click', () => store.setQuizStep(1));
    prev3.addEventListener('click', () => store.setQuizStep(2));
    
    optionCards.forEach(card => {
        card.addEventListener('click', () => {
            const key = card.getAttribute('data-key');
            const val = card.getAttribute('data-value');
            store.setQuizAnswer(key, val);

            const step = store.state.quizStep;
            if (step < 3) {
                store.setQuizStep(step + 1);
            } else {
                store.finishQuiz();
            }
        });
    });

    restartBtn.addEventListener('click', () => store.resetQuiz());

    // Result Add to Cart
    document.getElementById('result-add-to-cart-btn').addEventListener('click', () => {
        if (store.state.quizResult) {
            store.addToCart(store.state.quizResult.id);
            // Open Cart Drawer
            document.getElementById('cart-toggle-btn').click();
        }
    });

    // Result view details modal
    document.getElementById('result-view-details-btn').addEventListener('click', () => {
        if (store.state.quizResult) {
            openProductDetailsModal(store.state.quizResult.id);
        }
    });
}

// ========================================================
// --- PRODUCT COMPARE DRAWER & COMPARISON TABLE ---
// ========================================================
function renderCompareDrawer(state) {
    const drawer = document.getElementById('compare-drawer');
    const countEl = document.getElementById('compare-count');
    const container = document.getElementById('compare-drawer-items');

    if (!drawer) return;

    const count = state.compareList.length;
    countEl.innerText = count;

    if (count > 0) {
        drawer.classList.add('active');
    } else {
        drawer.classList.remove('active');
    }

    if (count === 0) {
        container.innerHTML = `<div class="compare-drawer-empty">Select up to 3 scents to compare.</div>`;
        return;
    }

    container.innerHTML = '';
    state.compareList.forEach(p => {
        const item = document.createElement('div');
        item.className = 'compare-item';
        item.innerHTML = `
            <img src="${p.image}" alt="${p.name}" onerror="this.src='assets/hero.jpg';">
            <span>${p.name}</span>
            <button class="compare-item-remove" data-id="${p.id}" aria-label="Remove from comparison"><i data-lucide="x"></i></button>
        `;
        item.querySelector('.compare-item-remove').addEventListener('click', (e) => {
            e.stopPropagation();
            store.toggleCompare(p.id);
        });
        container.appendChild(item);
    });
}

function setupCompareDrawerEvents() {
    const closeBtn = document.getElementById('compare-drawer-close-btn');
    const compareTrigger = document.getElementById('compare-trigger-btn');
    const compareOverlay = document.getElementById('compare-modal-overlay');
    const compareClose = document.getElementById('compare-modal-close');
    const compareTable = document.getElementById('compare-table');

    if (!closeBtn) return;

    closeBtn.addEventListener('click', () => {
        document.getElementById('compare-drawer').classList.remove('active');
    });

    // Modal Close
    compareClose.addEventListener('click', () => compareOverlay.classList.remove('active'));

    // Open Compare Details Modal & construct Table
    compareTrigger.addEventListener('click', () => {
        const items = store.state.compareList;
        if (items.length === 0) return;

        // Render Table Columns
        compareTable.innerHTML = `
            <tr>
                <th>Detail</th>
                ${items.map(p => `
                    <th>
                        <div class="compare-img-col">
                            <img src="${p.image}" alt="${p.name}" onerror="this.src='assets/hero.jpg';">
                            <span>${p.name}</span>
                            <button class="btn btn-secondary btn-xs add-compare-to-cart" data-id="${p.id}">Add to Safe</button>
                        </div>
                    </th>
                `).join('')}
            </tr>
            <tr>
                <td>Category</td>
                ${items.map(p => `<td>${p.category} Collection</td>`).join('')}
            </tr>
            <tr>
                <td>Scent profile</td>
                ${items.map(p => `<td>${p.tags.join(', ')}</td>`).join('')}
            </tr>
            <tr>
                <td>Price</td>
                ${items.map(p => `<td class="compare-price-val">$${p.price.toFixed(2)}</td>`).join('')}
            </tr>
            <tr>
                <td>Longevity</td>
                ${items.map(p => `<td>${p.longevity}% (${p.longevity > 85 ? 'Eternal' : 'Moderate'})</td>`).join('')}
            </tr>
            <tr>
                <td>Top Notes</td>
                ${items.map(p => `<td>${p.topNotes}</td>`).join('')}
            </tr>
            <tr>
                <td>Heart Notes</td>
                ${items.map(p => `<td>${p.middleNotes}</td>`).join('')}
            </tr>
            <tr>
                <td>Base Notes</td>
                ${items.map(p => `<td>${p.baseNotes}</td>`).join('')}
            </tr>
            <tr>
                <td>Description</td>
                ${items.map(p => `<td style="font-size:0.75rem; color:var(--text-muted); font-weight:300;">${p.description}</td>`).join('')}
            </tr>
        `;

        // Bind Safe Add Buttons inside Compare Table
        compareTable.querySelectorAll('.add-compare-to-cart').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-id'));
                store.addToCart(id);
                compareOverlay.classList.remove('active');
                // Open Cart Drawer
                document.getElementById('cart-toggle-btn').click();
            });
        });

        compareOverlay.classList.add('active');
        lucide.createIcons();
    });
}

// ========================================================
// --- VIP PORTAL SYSTEM (TABS, WISHLIST, RECENT, PROFILE) ---
// ========================================================
function renderVIPPortal(state) {
    // User profile sidebar meta
    const userMetaDisplay = document.getElementById('portal-user-meta-display');
    if (userMetaDisplay && state.user) {
        userMetaDisplay.innerHTML = `
            ${state.user.avatar}
            <h4>${state.user.name}</h4>
            <span class="tier-badge">${state.user.tier}</span>
            <span class="join-date">Member since ${state.user.joined}</span>
        `;
    }

    // Prefill form values
    const formName = document.getElementById('profile-name-input');
    const formEmail = document.getElementById('profile-email-input');
    const formPhone = document.getElementById('profile-phone-input');
    const formCountry = document.getElementById('profile-country-input');
    const formAddress = document.getElementById('profile-address-input');
    const formCity = document.getElementById('profile-city-input');
    const formZip = document.getElementById('profile-zip-input');

    if (formName && state.user && !formName.value) {
        formName.value = state.user.name;
        formEmail.value = state.user.email;
        formPhone.value = state.user.phone;
        formCountry.value = state.user.shippingAddress.country;
        formAddress.value = state.user.shippingAddress.address;
        formCity.value = state.user.shippingAddress.city;
        formZip.value = state.user.shippingAddress.zip;
    }

    // Render Wishlist Pane
    const wishlistGrid = document.getElementById('portal-wishlist-grid');
    if (wishlistGrid) {
        if (state.wishlist.length === 0) {
            wishlistGrid.innerHTML = `
                <div class="portal-empty-state">
                    <i data-lucide="heart"></i>
                    <h5>No fragrances in wishlist</h5>
                    <p>Add products to your wishlist by clicking the heart icon on cards.</p>
                </div>
            `;
        } else {
            wishlistGrid.innerHTML = '';
            state.wishlist.forEach(p => {
                const card = document.createElement('div');
                card.className = 'product-card glass-panel';
                card.innerHTML = `
                    <div class="product-image-container">
                        <img src="${p.image}" alt="${p.name}" class="product-image" onerror="this.src='assets/hero.jpg';">
                    </div>
                    <div class="product-info">
                        <h3 class="product-title" style="font-size:1rem;">${p.name}</h3>
                        <span class="product-price" style="font-size:0.95rem;">$${p.price.toFixed(2)}</span>
                        <button class="product-btn-add" data-id="${p.id}"><i data-lucide="shopping-bag"></i> Add</button>
                    </div>
                `;
                card.querySelector('.product-btn-add').addEventListener('click', (e) => {
                    e.stopPropagation();
                    store.addToCart(p.id);
                });
                card.addEventListener('click', () => openProductDetailsModal(p.id));
                wishlistGrid.appendChild(card);
            });
        }
    }

    // Render Recently Viewed Pane
    const recentGrid = document.getElementById('portal-recent-grid');
    if (recentGrid) {
        if (state.recentlyViewed.length === 0) {
            recentGrid.innerHTML = `
                <div class="portal-empty-state">
                    <i data-lucide="history"></i>
                    <h5>No recently viewed fragrances</h5>
                    <p>Start exploring our curated collection to populate your list.</p>
                </div>
            `;
        } else {
            recentGrid.innerHTML = '';
            state.recentlyViewed.forEach(p => {
                const card = document.createElement('div');
                card.className = 'product-card glass-panel';
                card.innerHTML = `
                    <div class="product-image-container">
                        <img src="${p.image}" alt="${p.name}" class="product-image" onerror="this.src='assets/hero.jpg';">
                    </div>
                    <div class="product-info">
                        <h3 class="product-title" style="font-size:1rem;">${p.name}</h3>
                        <span class="product-price" style="font-size:0.95rem;">$${p.price.toFixed(2)}</span>
                    </div>
                `;
                card.addEventListener('click', () => openProductDetailsModal(p.id));
                recentGrid.appendChild(card);
            });
        }
    }

    // Render Order history List
    const ordersList = document.getElementById('portal-orders-list');
    if (ordersList) {
        if (state.orders.length === 0) {
            ordersList.innerHTML = `
                <div class="portal-empty-state">
                    <i data-lucide="package"></i>
                    <h5>No orders placed yet</h5>
                    <p>When you complete purchases, your order logs will show up here.</p>
                </div>
            `;
        } else {
            ordersList.innerHTML = '';
            state.orders.forEach(order => {
                const oCard = document.createElement('div');
                oCard.className = 'order-card';
                oCard.innerHTML = `
                    <div class="order-card-header">
                        <span class="order-ref">Order Reference: ${order.id}</span>
                        <span class="order-date">Placed: ${order.date}</span>
                        <span class="order-status">Status: <strong>${order.status}</strong></span>
                    </div>
                    <div class="order-card-items">
                        ${order.items.map(item => `
                            <div class="order-card-item">
                                <span>${item.name} <span class="item-qty">x${item.quantity}</span></span>
                                <span>$${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="order-card-footer">
                        <span class="order-total-lbl">Total Paid (Secure Courier)</span>
                        <span class="order-total-val">$${order.totals.total.toFixed(2)}</span>
                    </div>
                `;
                ordersList.appendChild(oCard);
            });
        }
    }
}

function setupPortalTabsEvents() {
    const tabs = document.querySelectorAll('.portal-tab-btn');
    const tabPanes = document.querySelectorAll('.portal-tab-pane');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));

            tab.classList.add('active');
            const targetTab = tab.getAttribute('data-tab');
            document.getElementById(`tab-${targetTab}`).classList.add('active');
        });
    });

    // Profile form saving
    const profileForm = document.getElementById('portal-profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const updatedProfile = {
                ...store.state.user,
                name: document.getElementById('profile-name-input').value,
                email: document.getElementById('profile-email-input').value,
                phone: document.getElementById('profile-phone-input').value,
                shippingAddress: {
                    address: document.getElementById('profile-address-input').value,
                    city: document.getElementById('profile-city-input').value,
                    zip: document.getElementById('profile-zip-input').value,
                    country: document.getElementById('profile-country-input').value
                }
            };

            try {
                await store.updateProfile(updatedProfile);
                showToast("VIP Profile updated successfully.", "shield-check");
            } catch (err) {
                showToast(err.message, "alert-circle");
            }
        });
    }
}

// ========================================================
// --- CLIENT TESTIMONIALS REVIEWS ---
// ========================================================
function renderTestimonials(state) {
    const container = document.getElementById('reviews-grid');
    if (!container) return;

    container.innerHTML = '';
    state.reviews.forEach(review => {
        const item = document.createElement('div');
        item.className = 'review-card glass-panel';
        item.innerHTML = `
            <div class="review-header">
                <div>
                    <span class="reviewer-name">${review.name}</span>
                    <span class="reviewed-perfume">${review.perfume}</span>
                </div>
                <div class="review-stars">
                    ${Array(review.rating).fill('<i data-lucide="star"></i>').join('')}
                </div>
            </div>
            <p>"${review.comment}"</p>
            <span class="review-date">${review.date}</span>
        `;
        container.appendChild(item);
    });
}

function setupReviewsFormEvents() {
    const form = document.getElementById('review-form');
    const ratingInput = document.getElementById('rating-input');

    if (!form || !ratingInput) return;

    let ratingSelected = 5;
    const ratingBtns = ratingInput.querySelectorAll('button');

    ratingBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            ratingSelected = parseInt(btn.getAttribute('data-rating'));
            ratingBtns.forEach((b, idx) => {
                if (idx < ratingSelected) b.classList.add('active');
                else b.classList.remove('active');
            });
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const reviewData = {
            name: document.getElementById('review-name').value,
            perfume: document.getElementById('review-perfume').value,
            rating: ratingSelected,
            comment: document.getElementById('review-comment').value
        };

        try {
            await store.submitReview(reviewData);
            showToast("Testimonial registered successfully.", "award");
            form.reset();
            ratingBtns.forEach((b, i) => b.classList.add('active')); // Reset to 5 stars
            ratingSelected = 5;
        } catch (err) {
            showToast(err.message, "alert-circle");
        }
    });
}

// ========================================================
// --- CHECKOUT SUBMISSION FLOW ---
// ========================================================
function setupCheckoutFlowEvents() {
    const overlay = document.getElementById('checkout-modal-overlay');
    const checkoutContainer = document.getElementById('checkout-container');
    const successScreen = document.getElementById('checkout-success');
    const form = document.getElementById('checkout-form');

    // Navigation buttons
    const toStep1Btn = document.getElementById('checkout-to-step-1');
    const toStep2Btn = document.getElementById('checkout-to-step-2');
    const toStep3Btn = document.getElementById('checkout-to-step-3');
    const successCloseBtn = document.getElementById('success-close-btn');

    // Checkout Form step indicators
    const switchStep = (step) => {
        document.querySelectorAll('.checkout-form-step').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.indicator-step').forEach(ind => ind.classList.remove('active'));

        document.getElementById(`checkout-form-${step}`).classList.add('active');
        document.getElementById(`step-ind-${step}`).classList.add('active');
    };

    // Form Navigation Click
    if (toStep2Btn) {
        toStep2Btn.addEventListener('click', () => {
            const name = document.getElementById('shipping-name').value;
            const email = document.getElementById('shipping-email').value;
            const addr = document.getElementById('shipping-address').value;
            const city = document.getElementById('shipping-city').value;
            const zip = document.getElementById('shipping-zip').value;

            if (!name || !email || !addr || !city || !zip) {
                showToast("Please fill all shipping details.", "alert-circle");
                return;
            }
            switchStep(2);
        });
    }

    if (toStep3Btn) {
        toStep3Btn.addEventListener('click', () => {
            const card = document.getElementById('card-number').value;
            const exp = document.getElementById('card-expiry').value;
            const cvv = document.getElementById('card-cvv').value;

            if (!card || !exp || !cvv) {
                showToast("Please complete your card details.", "alert-circle");
                return;
            }
            // Populate Summary block
            renderCheckoutSummaryBlock();
            switchStep(3);
        });
    }

    if (toStep1Btn) toStep1Btn.addEventListener('click', () => switchStep(1));

    // Form 3 back navigation
    const backTo2Btn = document.querySelector('#checkout-form-3 #checkout-to-step-2');
    if (backTo2Btn) {
        backTo2Btn.addEventListener('click', () => switchStep(2));
    }

    // Submit Checkout Form
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const placeOrderBtn = document.getElementById('place-order-btn');
            placeOrderBtn.disabled = true;
            placeOrderBtn.innerText = "Securing transaction...";

            const shippingData = {
                name: document.getElementById('shipping-name').value,
                email: document.getElementById('shipping-email').value,
                address: document.getElementById('shipping-address').value,
                city: document.getElementById('shipping-city').value,
                zip: document.getElementById('shipping-zip').value
            };

            try {
                const order = await store.placeOrder(shippingData);
                document.getElementById('success-ref').innerText = order.id;

                checkoutContainer.style.display = 'none';
                successScreen.style.display = 'flex';
                showToast("Order secured successfully.", "shield-check");
            } catch (err) {
                showToast(err.message, "alert-circle");
            } finally {
                placeOrderBtn.disabled = false;
                placeOrderBtn.innerText = "Place Order";
            }
        });
    }

    if (successCloseBtn) {
        successCloseBtn.addEventListener('click', () => overlay.classList.remove('active'));
    }

    // Close buttons on click outside
    setupModalClosers();
}

function renderCheckoutSummaryBlock() {
    const summaryItems = document.getElementById('checkout-summary-items');
    const totalEl = document.getElementById('checkout-summary-total');
    const couponRow = document.getElementById('checkout-coupon-row');
    const discountEl = document.getElementById('checkout-discount-val');

    if (!summaryItems || !totalEl) return;

    summaryItems.innerHTML = '';
    store.state.cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'summary-item-row';
        row.innerHTML = `
            <span class="summary-item-name">${item.name} (x${item.quantity})</span>
            <span class="summary-item-val">$${(item.price * item.quantity).toFixed(2)}</span>
        `;
        summaryItems.appendChild(row);
    });

    const { total, discount, appliedCoupon } = store.state.cartTotals;
    totalEl.innerText = `$${total.toFixed(2)}`;

    if (appliedCoupon) {
        couponRow.style.display = 'flex';
        discountEl.innerText = `-$${discount.toFixed(2)}`;
    } else {
        couponRow.style.display = 'none';
    }
}

// ========================================================
// --- CHECKOUT TRIGGER FROM CART DRAWER ---
// ========================================================
function setupCheckoutTrigger() {
    const checkoutBtn = document.getElementById('checkout-btn');
    if (!checkoutBtn) return;

    checkoutBtn.addEventListener('click', () => {
        if (store.state.cart.length === 0) return;
        
        // Hide cart drawer
        document.getElementById('cart-close-btn').click();

        // Prefill delivery form fields if VIP profile has them saved
        if (store.state.user) {
            document.getElementById('shipping-name').value = store.state.user.name;
            document.getElementById('shipping-email').value = store.state.user.email;
            document.getElementById('shipping-address').value = store.state.user.shippingAddress.address;
            document.getElementById('shipping-city').value = store.state.user.shippingAddress.city;
            document.getElementById('shipping-zip').value = store.state.user.shippingAddress.zip;
        }

        // Open checkout modal
        const overlay = document.getElementById('checkout-modal-overlay');
        overlay.classList.add('active');
        
        document.getElementById('checkout-container').style.display = 'block';
        document.getElementById('checkout-success').style.display = 'none';
        
        // Switch to Step 1
        document.querySelectorAll('.checkout-form-step').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.indicator-step').forEach(ind => ind.classList.remove('active'));

        document.getElementById(`checkout-form-1`).classList.add('active');
        document.getElementById(`step-ind-1`).classList.add('active');
    });
}

// ========================================================
// --- TOAST SYSTEM ---
// ========================================================
function showToast(message, iconName = "info") {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <i data-lucide="${iconName}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    setTimeout(() => {
        toast.classList.add('removing');
        toast.addEventListener('animationend', () => toast.remove());
    }, 4000);
}

// ========================================================
// --- EXTRA PREMIUM FEATURES (FAQ, CONTACT, BACK-TO-TOP, MOCK PAGES) ---
// ========================================================
function setupExtraPremiumFeaturesEvents() {
    // FAQ Accordions
    const faqCards = document.querySelectorAll('.faq-card');
    faqCards.forEach(card => {
        card.addEventListener('click', () => {
            const answer = card.querySelector('.faq-answer');
            const icon = card.querySelector('.faq-icon');
            const isOpen = card.classList.contains('active');

            // Close other open answers
            faqCards.forEach(c => {
                c.classList.remove('active');
                const ans = c.querySelector('.faq-answer');
                const ic = c.querySelector('.faq-icon');
                if (ans) ans.style.maxHeight = '0';
                if (ic) ic.style.transform = 'rotate(0deg)';
            });

            if (!isOpen) {
                card.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + 'px';
                icon.style.transform = 'rotate(45deg)';
            }
        });
    });

    // Contact Form Submission
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name').value;
            showToast(`Thank you, ${name}. Your concierge message has been securely submitted.`, "mail");
            contactForm.reset();
        });
    }

    // Back to Top button handler
    const backToTopBtn = document.getElementById('back-to-top-btn');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTopBtn.style.opacity = '1';
                backToTopBtn.style.visibility = 'visible';
            } else {
                backToTopBtn.style.opacity = '0';
                backToTopBtn.style.visibility = 'hidden';
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 404 / 500 Screen Preview triggers
    const trigger404Btn = document.getElementById('trigger-404-btn');
    const trigger500Btn = document.getElementById('trigger-500-btn');
    const modal404 = document.getElementById('modal-404-overlay');
    const modal500 = document.getElementById('modal-500-overlay');

    if (trigger404Btn && modal404) {
        trigger404Btn.addEventListener('click', () => {
            modal404.classList.add('active');
        });
        document.getElementById('modal-404-close').addEventListener('click', () => {
            modal404.classList.remove('active');
        });
    }

    if (trigger500Btn && modal500) {
        trigger500Btn.addEventListener('click', () => {
            modal500.classList.add('active');
        });
        document.getElementById('modal-500-close').addEventListener('click', () => {
            modal500.classList.remove('active');
        });
    }
}

// ========================================================
// --- INITIAL BOOTSTRAP TRIGGER CALLS ---
// ========================================================
setupCheckoutTrigger();
