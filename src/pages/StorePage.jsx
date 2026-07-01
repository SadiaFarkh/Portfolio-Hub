import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Heart, 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  Sparkles, 
  Star, 
  X, 
  Check, 
  Lock, 
  ChevronRight,
  ArrowLeft,
  MapPin
} from 'lucide-react';

import { STORE_PRODUCTS, STORE_COUPONS } from '../data/storeData';
import { CURRENCY_MAPPINGS, MARKET_LOCATIONS } from '../data/marketplaceData';
import SEO from '../components/SEO';
import PageTransition from '../components/PageTransition';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function StorePage() {
  // App States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [isLoading, setIsLoading] = useState(false);

  // Cart, Wishlist, Compare States (LocalStorage backed)
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_store_cart')) || [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_store_wishlist')) || [];
    } catch {
      return [];
    }
  });
  
  // Dialog/Drawer States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_store_coupon')) || null;
    } catch {
      return null;
    }
  });
  const [couponError, setCouponError] = useState('');

  // Geolocation & IP detection states
  const [locations, setLocations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_store_locations_list')) || MARKET_LOCATIONS;
    } catch {
      return MARKET_LOCATIONS;
    }
  });

  const [currencyMappings, setCurrencyMappings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_store_currency_mappings')) || CURRENCY_MAPPINGS;
    } catch {
      return CURRENCY_MAPPINGS;
    }
  });

  const [selectedLocation, setSelectedLocation] = useState(() => {
    return localStorage.getItem('ph_store_location') || localStorage.getItem('ph_market_billing_location') || 'New York';
  });

  const [isDetecting, setIsDetecting] = useState(false);

  useEffect(() => {
    localStorage.setItem('ph_store_location', selectedLocation);
  }, [selectedLocation]);

  useEffect(() => {
    localStorage.setItem('ph_store_locations_list', JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem('ph_store_currency_mappings', JSON.stringify(currencyMappings));
  }, [currencyMappings]);

  const getCurrencyFromCountry = (country) => {
    const c = country.toLowerCase();
    if (c.includes('pakistan')) return { code: 'PKR', symbol: 'Rs.', rate: 280 };
    if (c.includes('united states') || c.includes('usa')) return { code: 'USD', symbol: '$', rate: 1 };
    if (c.includes('united kingdom') || c.includes('uk') || c.includes('great britain') || c.includes('england')) return { code: 'GBP', symbol: '£', rate: 0.78 };
    if (c.includes('united arab emirates') || c.includes('uae') || c.includes('dubai')) return { code: 'AED', symbol: 'AED ', rate: 3.67 };
    if (c.includes('saudi arabia')) return { code: 'SAR', symbol: 'SR ', rate: 3.75 };
    if (c.includes('canada')) return { code: 'CAD', symbol: 'CA$', rate: 1.36 };
    if (c.includes('australia')) return { code: 'AUD', symbol: 'A$', rate: 1.50 };
    if (c.includes('germany') || c.includes('france') || c.includes('italy') || c.includes('spain') || c.includes('netherlands') || c.includes('europe') || c.includes('ireland') || c.includes('belgium')) {
      return { code: 'EUR', symbol: '€', rate: 0.92 };
    }
    if (c.includes('india')) return { code: 'INR', symbol: '₹', rate: 83.5 };
    return { code: 'USD', symbol: '$', rate: 1 };
  };

  const getSymbolFromCode = (code) => {
    const symbols = {
      USD: '$',
      GBP: '£',
      EUR: '€',
      PKR: 'Rs.',
      INR: '₹',
      AED: 'AED ',
      SAR: 'SR ',
      CAD: 'CA$',
      AUD: 'A$'
    };
    return symbols[code] || '$';
  };

  const fallbackToIPLookup = async () => {
    try {
      const ipRes = await fetch('https://ipapi.co/json/');
      const ipData = await ipRes.json();
      if (ipData && ipData.city) {
        const city = ipData.city;
        const country = ipData.country_name || 'United States';
        const currency = ipData.currency || 'USD';
        const currencyInfo = getCurrencyFromCountry(country);
        
        setCurrencyMappings(prev => ({
          ...prev,
          [city]: {
            code: currency,
            symbol: getSymbolFromCode(currency),
            rate: currencyInfo.rate
          }
        }));
        
        setLocations(prev => {
          if (!prev.includes(city)) {
            return [...prev, city];
          }
          return prev;
        });

        setSelectedLocation(city);
      }
    } catch (err) {
      console.error('IP location detection failed', err);
      setSelectedLocation('New York');
    } finally {
      setIsDetecting(false);
    }
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`);
            const data = await res.json();
            if (data && data.address) {
              const city = data.address.city || data.address.town || data.address.village || data.address.state || 'Lahore';
              const country = data.address.country || 'Pakistan';
              const currencyInfo = getCurrencyFromCountry(country);

              setCurrencyMappings(prev => ({
                ...prev,
                [city]: {
                  code: currencyInfo.code,
                  symbol: currencyInfo.symbol,
                  rate: currencyInfo.rate
                }
              }));

              setLocations(prev => {
                if (!prev.includes(city)) {
                  return [...prev, city];
                }
                return prev;
              });

              setSelectedLocation(city);
              setIsDetecting(false);
            } else {
              await fallbackToIPLookup();
            }
          } catch (err) {
            console.error('Reverse geocoding failed', err);
            await fallbackToIPLookup();
          }
        },
        async (error) => {
          console.warn('Geolocation permission denied or failed, attempting IP fallback', error);
          await fallbackToIPLookup();
        },
        { timeout: 8000 }
      );
    } else {
      fallbackToIPLookup();
    }
  };

  useEffect(() => {
    const savedLocation = localStorage.getItem('ph_store_location');
    if (!savedLocation) {
      handleDetectLocation();
    }
  }, []);

  const activeCurrency = useMemo(() => {
    return currencyMappings[selectedLocation] || { code: 'USD', symbol: '$', rate: 1 };
  }, [selectedLocation, currencyMappings]);

  const formatPrice = (priceInUSD) => {
    const converted = priceInUSD * activeCurrency.rate;
    return `${activeCurrency.symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: activeCurrency.code === 'PKR' ? 0 : 2,
      maximumFractionDigits: activeCurrency.code === 'PKR' ? 0 : 2
    })}`;
  };

  // Checkout States
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [shippingName, setShippingName] = useState('');
  const [shippingEmail, setShippingEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingZip, setShippingZip] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderRef, setOrderRef] = useState('');

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('ph_store_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ph_store_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (activeCoupon) {
      localStorage.setItem('ph_store_coupon', JSON.stringify(activeCoupon));
    } else {
      localStorage.removeItem('ph_store_coupon');
    }
  }, [activeCoupon]);

  // Loading shimmer triggers on filters
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, sortBy]);

  // Pricing calculations
  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discount = 0;
    if (activeCoupon) {
      discount = Math.round(subtotal * (activeCoupon.value / 100));
    }
    const total = subtotal - discount;
    return { subtotal, discount, total };
  }, [cart, activeCoupon]);

  // Wishlist toggle
  const toggleWishlist = (id) => {
    if (wishlist.includes(id)) {
      setWishlist(wishlist.filter(wId => wId !== id));
    } else {
      setWishlist([...wishlist, id]);
    }
  };

  // Add to cart
  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setIsCartOpen(true);
  };

  // Remove / quantity edits
  const updateQuantity = (id, delta) => {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      setCart(cart.filter(i => i.id !== id));
    } else {
      setCart(cart.map(i => i.id === id ? { ...i, quantity: newQty } : i));
    }
  };

  // Apply VIP Coupon code
  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponCode.trim().toUpperCase();
    if (STORE_COUPONS[code]) {
      setActiveCoupon(STORE_COUPONS[code]);
      setCouponCode('');
    } else {
      setCouponError('Invalid promo code');
    }
  };

  // Checkout submission
  const handlePlaceOrder = (e) => {
    e.preventDefault();
    const ref = `PH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderRef(ref);
    setOrderSuccess(true);
    setCart([]);
    setActiveCoupon(null);
  };

  // Dynamic Product Filter Logic
  const filteredProducts = useMemo(() => {
    let list = [...STORE_PRODUCTS];
    
    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Search query lookup
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  // Stylized Premium Gradient Visual cover generator
  const getProductCover = (id, category) => {
    const product = STORE_PRODUCTS.find(p => p.id === id);
    const imageUrl = product?.image || '';

    return (
      <div className="w-full h-44 relative overflow-hidden select-none border-b border-slate-100/10 dark:border-slate-800/80 bg-slate-100 dark:bg-slate-950">
        <img
          src={imageUrl}
          alt={product?.name || category}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <div className="absolute bottom-4 left-4 text-left">
          <span className="text-[9px] font-bold text-white bg-slate-900/70 dark:bg-black/70 px-2 py-0.5 rounded uppercase tracking-widest backdrop-blur-sm">
            {category}
          </span>
        </div>
      </div>
    );
  };

  return (
    <PageTransition>
      <SEO title="Perfume Haven Store" />
      <div className="space-y-8 pb-12 select-none relative">
        
        {/* Banner Announcement */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 text-white py-2.5 px-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-2 shadow-sm text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <Sparkles size={13} className="animate-pulse" />
            <span>VIP Code: <strong className="font-bold underline">HAVEN15</strong> for 15% off premium scents</span>
          </div>
          <span>Complimentary secure shipping included</span>
        </div>

        {/* Brand Header */}
        <div className="text-center py-6 space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Perfume Haven
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Experience the art of liquid luxury. Find your matching concentrates, artisan crafted to evoke emotions.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-6">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 scrollbar-none">
            {['all', 'Woody', 'Citrus', 'Floral', 'Amber'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-450 border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-850'
                }`}
              >
                {cat === 'all' ? 'All Collections' : cat}
              </button>
            ))}
          </div>

          {/* Search and Sorting */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            {/* Search */}
            <div className="relative w-full sm:max-w-xs">
              <Search size={14} className="absolute left-3.5 top-3.5 text-slate-450 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Search notes, names or key tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-105 font-medium"
              />
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium"
            >
              <option value="default">Default Sorting</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Client Rating</option>
            </select>

            {/* Location Selector */}
            <div className="flex items-center gap-1.5 w-full sm:w-auto border border-slate-200 dark:border-slate-750 rounded-xl bg-white dark:bg-slate-900 px-2.5 py-1 select-none">
              <button 
                type="button"
                onClick={handleDetectLocation}
                disabled={isDetecting}
                title="Detect My Location"
                className={`text-amber-600 shrink-0 hover:text-amber-700 transition-colors p-0.5 cursor-pointer rounded-lg ${isDetecting ? 'animate-spin' : 'hover:scale-110 active:scale-95'}`}
              >
                <MapPin size={13} className={isDetecting ? "" : "animate-pulse"} />
              </button>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full min-w-[155px] text-xs outline-none cursor-pointer bg-transparent text-slate-700 dark:text-slate-350 font-medium py-1.5 pr-2"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc} className="dark:bg-slate-900">
                    {loc} ({currencyMappings[loc]?.code || 'USD'})
                  </option>
                ))}
              </select>
            </div>

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all cursor-pointer shrink-0"
            >
              <ShoppingBag size={16} />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-600 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                  {cart.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Loader key={i} type="card-skeleton" />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                padding="none"
                hover={false}
                className="flex flex-col justify-between overflow-hidden relative group border border-slate-200/40 dark:border-slate-800/40 h-[380px]"
              >
                {/* Image Cover */}
                {getProductCover(product.id, product.category)}

                {/* Body Content */}
                <div className="p-5 flex-grow flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black text-slate-900 dark:text-white leading-tight">
                        {product.name}
                      </h3>
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="text-slate-400 hover:text-rose-500 dark:hover:text-rose-455 transition-colors cursor-pointer"
                      >
                        <Heart 
                          size={14} 
                          className={wishlist.includes(product.id) ? 'fill-rose-500 text-rose-500' : ''} 
                        />
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Rating & Price */}
                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/30 pt-3">
                    <span className="text-xs font-black text-slate-850 dark:text-slate-100">
                      {formatPrice(product.price)}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500">
                      <Star size={11} className="fill-amber-500" />
                      <span>{product.rating}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="grid grid-cols-2 border-t border-slate-100 dark:border-slate-800/40 divide-x divide-slate-100 dark:divide-slate-800/40 select-none">
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="py-3 text-[10px] font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors cursor-pointer text-center"
                  >
                    Quick View
                  </button>
                  <button
                    onClick={() => addToCart(product)}
                    className="py-3 text-[10px] font-bold text-indigo-650 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                  >
                    <Plus size={11} /> Add to Cart
                  </button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState 
            title="No Fragrances Found" 
            desc="No luxury scents match your selection. Try clearing your filters or resetting the search input bar."
          >
            <Button 
              variant="secondary" 
              size="sm" 
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
            >
              Reset Filters
            </Button>
          </EmptyState>
        )}

        {/* Product Quick-View Modal */}
        <Modal
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
          title={selectedProduct?.name}
          size="lg"
        >
          {selectedProduct && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
              {/* Product Visual */}
              <div className="rounded-2xl overflow-hidden shadow-sm h-full flex flex-col border border-slate-100 dark:border-slate-800">
                {getProductCover(selectedProduct.id, selectedProduct.category)}
                <div className="bg-slate-50 dark:bg-slate-950 p-6 flex-grow space-y-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Longevity Index</span>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-600 h-full" style={{ width: `${selectedProduct.longevity}%` }} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block text-right">{selectedProduct.longevity}% Performance</span>
                  </div>
                  <div className="space-y-1 bg-amber-500/5 dark:bg-amber-450/5 border border-amber-500/10 p-3 rounded-xl">
                    <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">Signature Recommendation</span>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">{selectedProduct.reason}</p>
                  </div>
                </div>
              </div>

              {/* Product Specifications */}
              <div className="space-y-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Overview</span>
                    <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed">{selectedProduct.description}</p>
                  </div>

                  <div className="space-y-2.5 border-t border-slate-100 dark:border-slate-850 pt-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Olfactory Notes</span>
                    <div className="grid grid-cols-3 gap-2.5 text-center">
                      <div className="bg-slate-50 dark:bg-slate-850 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                        <span className="text-[8px] font-bold text-slate-400 block uppercase">Top</span>
                        <span className="text-[9px] font-bold text-slate-700 dark:text-slate-350 block mt-0.5 truncate" title={selectedProduct.topNotes}>{selectedProduct.topNotes}</span>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-850 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                        <span className="text-[8px] font-bold text-slate-400 block uppercase">Middle</span>
                        <span className="text-[9px] font-bold text-slate-700 dark:text-slate-350 block mt-0.5 truncate" title={selectedProduct.middleNotes}>{selectedProduct.middleNotes}</span>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-850 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                        <span className="text-[8px] font-bold text-slate-400 block uppercase">Base</span>
                        <span className="text-[9px] font-bold text-slate-700 dark:text-slate-350 block mt-0.5 truncate" title={selectedProduct.baseNotes}>{selectedProduct.baseNotes}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-850 pt-4">
                  <span className="text-lg font-black text-slate-900 dark:text-white">{formatPrice(selectedProduct.price)}</span>
                  <div className="flex gap-2">
                    <Button 
                      variant="secondary" 
                      onClick={() => toggleWishlist(selectedProduct.id)}
                    >
                      <Heart 
                        size={13} 
                        className={wishlist.includes(selectedProduct.id) ? 'fill-rose-500 text-rose-500' : ''} 
                      />
                    </Button>
                    <Button 
                      variant="primary" 
                      onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); setIsCartOpen(true); }}
                      icon={Plus}
                    >
                      Add to Safe
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Cart Drawer Overlay */}
        <AnimatePresence>
          {isCartOpen && (
            <div className="fixed inset-0 z-50 overflow-hidden">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCartOpen(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />

              {/* Drawer Container */}
              <div className="absolute inset-y-0 right-0 max-w-full flex pl-10 select-none">
                <motion.div
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="w-screen max-w-md bg-white dark:bg-slate-900 border-l border-slate-205 dark:border-slate-800 shadow-2xl flex flex-col justify-between"
                >
                  {/* Header */}
                  <div className="p-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <ShoppingBag size={18} className="text-amber-600" />
                      Your Scent Safe ({cart.reduce((sum, i) => sum + i.quantity, 0)})
                    </h3>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-55 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Body List */}
                  <div className="flex-grow p-6 overflow-y-auto space-y-4">
                    {cart.length > 0 ? (
                      cart.map((item) => (
                        <div 
                          key={item.id} 
                          className="flex items-center gap-4 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/30"
                        >
                          {/* Mini styled icon box */}
                          <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-850 flex items-center justify-center text-slate-500 shrink-0 select-none">
                            <span className="text-[10px] font-bold tracking-widest uppercase">{item.category.slice(0, 3)}</span>
                          </div>

                          <div className="flex-grow text-left space-y-1.5">
                            <div className="flex items-start justify-between">
                              <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight block">{item.name}</span>
                              <button
                                onClick={() => updateQuantity(item.id, -item.quantity)}
                                className="text-slate-400 hover:text-rose-500 dark:hover:text-rose-455 transition-colors cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-350">{formatPrice(item.price * item.quantity)}</span>
                              {/* Quantity Controls */}
                              <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                                <button 
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                                >
                                  <Minus size={11} />
                                </button>
                                <span className="px-2 text-[10px] font-bold text-slate-800 dark:text-slate-200">{item.quantity}</span>
                                <button 
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                                >
                                  <Plus size={11} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <p className="text-xs text-slate-400 dark:text-slate-550">Your safe is empty. Add fragrances from the salon.</p>
                      </div>
                    )}
                  </div>

                  {/* Footer Totals */}
                  {cart.length > 0 && (
                    <div className="p-6 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 space-y-4">
                      {/* Coupon entry */}
                      <div className="space-y-1.5">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Promo code (e.g. HAVEN15)"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            className="flex-grow px-3 py-2 text-xs border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl outline-none focus:border-indigo-500"
                          />
                          <Button variant="secondary" size="sm" onClick={handleApplyCoupon}>
                            Apply
                          </Button>
                        </div>
                        {couponError && <p className="text-[10px] text-rose-500 font-semibold">{couponError}</p>}
                        {activeCoupon && (
                          <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/10 px-3 py-1.5 rounded-xl text-[10px] text-amber-705 dark:text-amber-400 font-bold">
                            <span>Code Applied: {activeCoupon.code} (-{activeCoupon.value}%)</span>
                            <button onClick={() => setActiveCoupon(null)} className="text-slate-455 hover:text-slate-700 cursor-pointer">
                              <X size={12} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Pricing items */}
                      <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/40 pt-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span className="text-slate-800 dark:text-slate-200">{formatPrice(totals.subtotal)}</span>
                        </div>
                        {totals.discount > 0 && (
                          <div className="flex justify-between text-amber-600 dark:text-amber-400">
                            <span>VIP Discount</span>
                            <span>-{formatPrice(totals.discount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm font-bold text-slate-905 dark:text-slate-50 border-t border-slate-100 dark:border-slate-800/40 pt-3">
                          <span>Grand Total</span>
                          <span>{formatPrice(totals.total)}</span>
                        </div>
                      </div>

                      <Button
                        variant="primary"
                        className="w-full text-center py-3 flex items-center justify-center gap-1.5"
                        onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); setCheckoutStep(1); setOrderSuccess(false); }}
                        icon={Lock}
                      >
                        Secure Checkout
                      </Button>
                    </div>
                  )}

                </motion.div>
              </div>

            </div>
          )}
        </AnimatePresence>

        {/* Checkout Wizard Modal */}
        <Modal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          title={orderSuccess ? 'Order Registered' : 'Secure Checkout'}
          size="md"
        >
          {orderSuccess ? (
            /* Success order screen */
            <div className="text-center py-8 space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto shadow-sm">
                <Check size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-905 dark:text-white">Your Signature Awaits</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                  Your luxury scent order has been registered. Our private courier is assembling your package with custom signature boxes.
                </p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/50 max-w-xs mx-auto text-xs font-semibold space-y-1">
                <p className="text-slate-500">Order Reference: <span className="text-slate-800 dark:text-slate-200 font-mono font-bold">{orderRef}</span></p>
                <p className="text-slate-555">Delivery: <span className="text-amber-600 dark:text-amber-400 font-bold">2-3 Business Days</span></p>
              </div>
              <div className="pt-2">
                <Button variant="primary" onClick={() => setIsCheckoutOpen(false)}>
                  Return to Salon
                </Button>
              </div>
            </div>
          ) : (
            /* Form steps */
            <form onSubmit={handlePlaceOrder} className="space-y-6 text-left select-none">
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/60 text-[10px] font-bold text-slate-400">
                <span className={checkoutStep === 1 ? 'text-indigo-650 dark:text-indigo-400' : ''}>1. Delivery</span>
                <ChevronRight size={10} />
                <span className={checkoutStep === 2 ? 'text-indigo-650 dark:text-indigo-400' : ''}>2. Payment</span>
                <ChevronRight size={10} />
                <span className={checkoutStep === 3 ? 'text-indigo-650 dark:text-indigo-400' : ''}>3. Review</span>
              </div>

              {checkoutStep === 1 && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-50 uppercase tracking-widest">Shipping Details</h4>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-455">Full Name</label>
                      <input 
                        type="text" 
                        required 
                        value={shippingName}
                        onChange={(e) => setShippingName(e.target.value)}
                        placeholder="Alexander Wright"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-455">Email Address</label>
                      <input 
                        type="email" 
                        required 
                        value={shippingEmail}
                        onChange={(e) => setShippingEmail(e.target.value)}
                        placeholder="alexander@luxury.com" 
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-455">Delivery Address</label>
                      <input 
                        type="text" 
                        required 
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="742 Evergreen Terrace" 
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500" 
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-455">City</label>
                        <input 
                          type="text" 
                          required 
                          value={shippingCity}
                          onChange={(e) => setShippingCity(e.target.value)}
                          placeholder="New York" 
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-455">Zip Code</label>
                        <input 
                          type="text" 
                          required 
                          value={shippingZip}
                          onChange={(e) => setShippingZip(e.target.value)}
                          placeholder="10001" 
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500" 
                        />
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 flex justify-end">
                    <Button variant="primary" onClick={() => { if (shippingName && shippingEmail && shippingAddress && shippingCity && shippingZip) setCheckoutStep(2); }}>
                      Continue to Payment
                    </Button>
                  </div>
                </div>
              )}

              {checkoutStep === 2 && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-50 uppercase tracking-widest">Card Details</h4>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-455">Card Number</label>
                      <input 
                        type="text" 
                        required 
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4111 2222 3333 4444" 
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500" 
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-455">Expiry Date</label>
                        <input 
                          type="text" 
                          required 
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY" 
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-455">CVV</label>
                        <input 
                          type="password" 
                          required 
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="•••" 
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500" 
                        />
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 flex justify-between">
                    <Button variant="secondary" onClick={() => setCheckoutStep(1)} icon={ArrowLeft}>
                      Back
                    </Button>
                    <Button variant="primary" onClick={() => { if (cardNumber && cardExpiry && cardCvv) setCheckoutStep(3); }}>
                      Review Order
                    </Button>
                  </div>
                </div>
              )}

              {checkoutStep === 3 && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-50 uppercase tracking-widest">Review & Place Order</h4>
                  <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
                    {/* Item list */}
                    <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                      {cart.map(item => (
                        <div key={item.id} className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-500">{item.name} (x{item.quantity})</span>
                          <span className="text-slate-800 dark:text-slate-200">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800/40 pt-3 space-y-1.5 text-xs font-semibold text-slate-655 dark:text-slate-400">
                      <div className="flex justify-between">
                        <span>Shipping Courier</span>
                        <span className="text-emerald-600 font-bold">Complimentary Express</span>
                      </div>
                      {totals.discount > 0 && (
                        <div className="flex justify-between text-amber-600">
                          <span>VIP Discount</span>
                          <span>-{formatPrice(totals.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-105/10">
                        <span>Total Balance</span>
                        <span>{formatPrice(totals.total)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between">
                    <Button variant="secondary" onClick={() => setCheckoutStep(2)} icon={ArrowLeft}>
                      Back
                    </Button>
                    <Button variant="primary" type="submit" icon={Check}>
                      Confirm Signature Order
                    </Button>
                  </div>
                </div>
              )}
            </form>
          )}
        </Modal>

      </div>
    </PageTransition>
  );
}
