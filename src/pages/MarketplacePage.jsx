import React, { useState, useEffect, useMemo } from 'react';

import { 
  Search, 
  MapPin, 
  Star, 
  Clock, 
  Calendar, 
  Check, 
  Heart, 
  DollarSign, 
  ShieldCheck,
  Zap,
  Droplet,
  Wind,
  Hammer,
  Sparkles,
  BookOpen,
  Camera,
  Trash2
} from 'lucide-react';

import { INITIAL_PROVIDERS, MARKET_CATEGORIES, MARKET_LOCATIONS, CURRENCY_MAPPINGS } from '../data/marketplaceData';
import SEO from '../components/SEO';
import PageTransition from '../components/PageTransition';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function MarketplacePage() {
  // Database States (LocalStorage backed)
  const [providers, setProviders] = useState(() => {
    return JSON.parse(localStorage.getItem('ph_market_providers')) || INITIAL_PROVIDERS;
  });
  const [bookings, setBookings] = useState(() => {
    return JSON.parse(localStorage.getItem('ph_market_bookings')) || [];
  });
  const [favorites, setFavorites] = useState(() => {
    return JSON.parse(localStorage.getItem('ph_market_favorites')) || [];
  });

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [isLoading, setIsLoading] = useState(false);
  const [billingLocation, setBillingLocation] = useState(() => {
    return localStorage.getItem('ph_market_billing_location') || 'Lahore';
  });

  // Dynamic Geolocation Database States
  const [locations, setLocations] = useState(() => {
    return JSON.parse(localStorage.getItem('ph_market_locations')) || MARKET_LOCATIONS;
  });
  const [currencyMappings, setCurrencyMappings] = useState(() => {
    return JSON.parse(localStorage.getItem('ph_market_currency_mappings')) || CURRENCY_MAPPINGS;
  });
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectError, setDetectError] = useState('');

  // Dialog States
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [bookingProvider, setBookingProvider] = useState(null);
  
  // Booking Form States
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [bookingTime, setBookingTime] = useState('10:00');
  const [bookingNotes, setBookingNotes] = useState('');
  const [isBookingSuccess, setIsBookingSuccess] = useState(false);

  // Review Form States
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('ph_market_providers', JSON.stringify(providers));
  }, [providers]);

  useEffect(() => {
    localStorage.setItem('ph_market_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('ph_market_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('ph_market_billing_location', billingLocation);
  }, [billingLocation]);

  useEffect(() => {
    localStorage.setItem('ph_market_locations', JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem('ph_market_currency_mappings', JSON.stringify(currencyMappings));
  }, [currencyMappings]);

  // Sync selectedLocation filter to billingLocation currency automatically
  useEffect(() => {
    if (selectedLocation !== 'all' && currencyMappings[selectedLocation]) {
      setBillingLocation(selectedLocation);
    }
  }, [selectedLocation, currencyMappings]);

  // Currency Converter calculations
  const activeCurrency = useMemo(() => {
    return currencyMappings[billingLocation] || { code: 'PKR', symbol: 'Rs.', rate: 280 };
  }, [billingLocation, currencyMappings]);

  const formatPrice = (usdValue) => {
    const converted = usdValue * activeCurrency.rate;
    if (activeCurrency.code === 'PKR') {
      return `Rs. ${Math.round(converted).toLocaleString()}`;
    }
    if (activeCurrency.code === 'AED') {
      return `AED ${Math.round(converted).toLocaleString()}`;
    }
    return `${activeCurrency.symbol}${converted.toFixed(activeCurrency.code === 'USD' || activeCurrency.code === 'GBP' ? 0 : 2)}`;
  };

  // Geolocation & IP detection logic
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
        
        // Add to mappings
        setCurrencyMappings(prev => ({
          ...prev,
          [city]: {
            code: currency,
            symbol: getSymbolFromCode(currency),
            rate: currencyInfo.rate
          }
        }));
        
        // Add to locations list
        setLocations(prev => {
          if (!prev.includes(city)) {
            return [...prev, city];
          }
          return prev;
        });

        setBillingLocation(city);
        setSelectedLocation(city);
      } else {
        setDetectError('Could not resolve your location details.');
      }
    } catch (err) {
      console.error('IP location detection failed', err);
      setDetectError('Location service unavailable.');
    } finally {
      setIsDetecting(false);
    }
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    setDetectError('');
    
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

              setBillingLocation(city);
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

  // Loading animation triggers on filter changes
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedLocation, sortBy]);

  // Analytics Calculations
  const stats = useMemo(() => {
    const totalBookings = bookings.length;
    const totalSpent = bookings.reduce((sum, b) => sum + b.cost, 0);
    const savedCount = favorites.length;
    return { totalBookings, totalSpent, savedCount };
  }, [bookings, favorites]);

  // Favorites toggle
  const toggleFavorite = (id) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(fId => fId !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  // Dynamic filter logic
  const filteredProviders = useMemo(() => {
    let list = [...providers];

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Location filter
    if (selectedLocation !== 'all') {
      list = list.filter(p => p.city.toLowerCase() === selectedLocation.toLowerCase());
    }

    // Search query keyword lookup
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.skills.some(s => s.toLowerCase().includes(q))
      );
    }

    // Sorting logic
    if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'experience') {
      list.sort((a, b) => b.experience - a.experience);
    } else if (sortBy === 'price-asc') {
      list.sort((a, b) => a.hourlyRate - b.hourlyRate);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.hourlyRate - a.hourlyRate);
    }

    return list;
  }, [providers, searchQuery, selectedCategory, selectedLocation, sortBy]);

  // Create booking submit handler
  const handleCreateBooking = (e) => {
    e.preventDefault();
    if (!bookingProvider) return;

    const cost = bookingProvider.hourlyRate * 2; // Flat 2 hour minimum booking cost
    const newBooking = {
      id: `bk-${Date.now()}`,
      providerId: bookingProvider.id,
      providerName: bookingProvider.name,
      category: bookingProvider.category,
      date: bookingDate,
      time: bookingTime,
      notes: bookingNotes.trim(),
      cost: cost,
      status: 'confirmed'
    };

    setBookings([newBooking, ...bookings]);
    setIsBookingSuccess(true);
    setBookingNotes('');
  };

  // Submit review handler
  const handleAddReview = (e) => {
    e.preventDefault();
    if (!selectedProvider || !reviewName.trim() || !reviewComment.trim()) return;

    const newReview = {
      id: Date.now(),
      customerName: reviewName.trim(),
      rating: reviewRating,
      date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
      comment: reviewComment.trim()
    };

    const updatedProviders = providers.map(p => {
      if (p.id === selectedProvider.id) {
        const reviews = [newReview, ...(p.reviews || [])];
        const ratingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
        const newRating = parseFloat((ratingSum / reviews.length).toFixed(1));
        return {
          ...p,
          reviews,
          reviewsCount: reviews.length,
          rating: newRating
        };
      }
      return p;
    });

    setProviders(updatedProviders);
    
    // Sync active details modal
    const updated = updatedProviders.find(p => p.id === selectedProvider.id);
    setSelectedProvider(updated);
    
    setReviewName('');
    setReviewComment('');
  };

  // Delete booking from database
  const handleDeleteBooking = (id) => {
    if (confirm('Cancel this service booking?')) {
      setBookings(bookings.filter(b => b.id !== id));
    }
  };

  // Dynamic Lucide category icon matching
  const getCategoryIcon = (category) => {
    const icons = {
      Electrician: Zap,
      Plumber: Droplet,
      'AC Technician': Wind,
      Carpenter: Hammer,
      Painter: Sparkles,
      'CCTV Installer': Camera,
      'Home Cleaning': Sparkles,
      Tutor: BookOpen
    };
    const IconComp = icons[category] || ShieldCheck;
    return <IconComp size={16} />;
  };

  return (
    <PageTransition>
      <SEO title="ServiceHub Marketplace" />
      <div className="space-y-8 pb-12 select-none relative text-left">
        
        {/* Marketplace header details */}
        <div className="text-center py-6 space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            ServiceHub
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Find trusted local professionals for home repairs, utility installations, and academics. Book instantly.
          </p>
        </div>

        {/* Billing Location Selector */}
        <div className="flex flex-col md:flex-row items-center gap-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/80 p-4 rounded-3xl w-full max-w-7xl mx-auto justify-between select-none">
          <div className="flex items-center gap-3 flex-1">
            <div className="p-3 bg-indigo-50 dark:bg-slate-950 text-indigo-650 dark:text-indigo-400 rounded-2xl ring-4 ring-indigo-50/50 dark:ring-indigo-950/20">
              <MapPin size={20} />
            </div>
            <div className="text-left space-y-0.5">
              <span className="text-[10px] font-black text-indigo-605 dark:text-indigo-400 block uppercase tracking-wider">Billing Region & Currency</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Pricing and service quotes adapt automatically to your selected city.</span>
              {detectError && <span className="text-[10px] font-bold text-rose-500 block">{detectError}</span>}
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
            {/* Detect Location Button */}
            <button
              onClick={handleDetectLocation}
              disabled={isDetecting}
              className={`w-full sm:w-auto px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm border ${
                isDetecting
                  ? 'bg-slate-105 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600'
              }`}
            >
              {isDetecting ? (
                <>
                  <span className="w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></span>
                  Detecting Location...
                </>
              ) : (
                <>
                  <MapPin size={13} />
                  Detect My Location
                </>
              )}
            </button>

            <select
              value={billingLocation}
              onChange={(e) => setBillingLocation(e.target.value)}
              className="w-full sm:w-auto p-3 text-xs border border-slate-200 dark:border-slate-805 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-bold sm:min-w-[180px]"
            >
              {locations.map((city) => {
                const mapping = currencyMappings[city] || { code: 'PKR', symbol: 'Rs.' };
                return (
                  <option key={city} value={city}>
                    {city} ({mapping.code} - {mapping.symbol.trim()})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Analytics Dashboard Widgets */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-7xl mx-auto">
          <Card padding="sm" className="flex items-center gap-4 glow-primary border border-slate-205 dark:border-slate-800/80">
            <div className="p-3 bg-indigo-50 dark:bg-slate-900 rounded-xl text-indigo-650 shrink-0">
              <Calendar size={18} />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-bold text-slate-455 block uppercase tracking-wider">My Active Bookings</span>
              <span className="text-lg font-black text-slate-805 dark:text-slate-100">{stats.totalBookings} Services</span>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-4 border border-slate-200/40 dark:border-slate-800/40">
            <div className="p-3 bg-emerald-50 dark:bg-slate-900 rounded-xl text-emerald-600 shrink-0">
              <DollarSign size={18} />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-bold text-slate-455 block uppercase tracking-wider">Allocated Budget</span>
              <span className="text-lg font-black text-slate-805 dark:text-slate-100">{formatPrice(stats.totalSpent)} spent</span>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-4 border border-slate-200/40 dark:border-slate-800/40">
            <div className="p-3 bg-amber-50 dark:bg-slate-900 rounded-xl text-amber-500 shrink-0">
              <Heart size={18} className="fill-amber-500 text-amber-500" />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-bold text-slate-455 block uppercase tracking-wider">Saved Providers</span>
              <span className="text-lg font-black text-slate-805 dark:text-slate-100">{stats.savedCount} verified</span>
            </div>
          </Card>
        </section>

        {/* Filter Toolbar controls */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-6 pt-4">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              All Categories
            </button>
            {MARKET_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  selectedCategory === cat.name
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-850'
                }`}
              >
                {getCategoryIcon(cat.name)}
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search, Location and Sort */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search size={14} className="absolute left-3.5 top-3.5 text-slate-455 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Search name, skills or bio..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-202 dark:border-slate-750 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium"
              />
            </div>

            {/* City Location selector */}
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full sm:w-auto p-2.5 text-xs border border-slate-202 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-355 font-bold"
            >
              <option value="all">All Cities</option>
              {locations.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>

            {/* Sort fields */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto p-2.5 text-xs border border-slate-202 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-355 font-bold"
            >
              <option value="rating">Sort: Client Rating</option>
              <option value="experience">Sort: Experience</option>
              <option value="price-asc">Sort: Price Low-High</option>
              <option value="price-desc">Sort: Price High-Low</option>
            </select>
          </div>
        </div>

        {/* Dynamic Booking History section if bookings exist */}
        {bookings.length > 0 && (
          <section className="space-y-3 max-w-7xl mx-auto bg-indigo-500/5 dark:bg-indigo-400/5 border border-indigo-500/10 p-5 rounded-3xl">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-widest flex items-center gap-1">
              <Clock size={13} />
              Active Booking Ledger Schedule
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookings.map((booking) => (
                <div 
                  key={booking.id} 
                  className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 p-4 rounded-2xl flex justify-between items-center text-xs"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-slate-905 dark:text-white block">{booking.providerName}</span>
                    <span className="text-[10px] text-slate-400 block">{booking.category} • {booking.date} at {booking.time}</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block">{formatPrice(booking.cost)} Est. Cost</span>
                  </div>
                  <button 
                    onClick={() => handleDeleteBooking(booking.id)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main Provider Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Loader key={i} type="card-skeleton" />
            ))}
          </div>
        ) : filteredProviders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProviders.map((provider) => {
              const isFav = favorites.includes(provider.id);
              
              return (
                <Card
                  key={provider.id}
                  padding="none"
                  hover={false}
                  className="flex flex-col justify-between overflow-hidden relative border border-slate-200/40 dark:border-slate-800/40 h-[380px]"
                >
                  {/* Card header meta */}
                  <div className="p-5 space-y-4 flex-grow flex flex-col justify-between">
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[10px] text-indigo-650 dark:text-indigo-400 bg-indigo-50 dark:bg-slate-900 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                          {getCategoryIcon(provider.category)}
                          <span>{provider.category}</span>
                        </div>
                        <button
                          onClick={() => toggleFavorite(provider.id)}
                          className="text-slate-400 hover:text-rose-500 dark:hover:text-rose-455 transition-colors cursor-pointer"
                        >
                          <Heart 
                            size={14} 
                            className={isFav ? 'fill-rose-500 text-rose-500' : ''} 
                          />
                        </button>
                      </div>

                      {/* Real Avatar + Name row */}
                      <div className="flex items-center gap-3 text-left">
                        <img 
                          src={provider.avatar} 
                          alt={provider.name} 
                          className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-50 dark:ring-slate-900/60"
                        />
                        <div className="space-y-0.5">
                          <h3 className="text-xs font-black text-slate-900 dark:text-white leading-tight">
                            {provider.name}
                          </h3>
                          <div className="flex items-center gap-2 text-[9px] text-slate-455 font-bold">
                            <span className="flex items-center gap-0.5"><MapPin size={10} /> {provider.area}, {provider.city}</span>
                            <span className="text-slate-300">•</span>
                            <span>{provider.experience}y Exp</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed text-left">
                        {provider.description}
                      </p>
                    </div>

                    {/* Skill tags */}
                    <div className="flex flex-wrap gap-1 border-t border-slate-100 dark:border-slate-800/30 pt-3 select-none">
                      {provider.skills.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="text-[9px] font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded">
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Rate and rating reviews */}
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/30 pt-3">
                      <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                        {formatPrice(provider.hourlyRate)}/hr
                      </span>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500">
                        <Star size={11} className="fill-amber-500" />
                        <span>{provider.rating} ({provider.reviewsCount} reviews)</span>
                      </div>
                    </div>

                  </div>

                  {/* Footers buttons */}
                  <div className="grid grid-cols-3 border-t border-slate-100 dark:border-slate-800/40 divide-x divide-slate-100 dark:divide-slate-800/40 select-none">
                    <button
                      onClick={() => setSelectedProvider(provider)}
                      className="py-2.5 text-[9px] sm:text-[10px] font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors cursor-pointer text-center"
                    >
                      Details
                    </button>
                    <a
                      href={`https://wa.me/${provider.whatsapp}?text=Hello%20${encodeURIComponent(provider.name)},%20I%20saw%20your%20profile%20on%20ServiceHub%20and%20wanted%20to%20inquire%20about%20booking%2520your%2520services.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 text-[9px] sm:text-[10px] font-bold text-emerald-650 dark:text-emerald-450 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                    >
                      WhatsApp
                    </a>
                    <button
                      onClick={() => { setBookingProvider(provider); setIsBookingSuccess(false); }}
                      className="py-2.5 text-[9px] sm:text-[10px] font-bold text-indigo-650 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                    >
                      Book Now
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState 
            title="No Providers Available" 
            desc="No service professionals match your filtering coordinates. Adjust search keywords or clear active tags."
          >
            <Button 
              variant="secondary" 
              size="sm" 
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setSelectedLocation('all'); }}
            >
              Reset Filters
            </Button>
          </EmptyState>
        )}

        {/* Provider details quick view & review Modal */}
        <Modal
          isOpen={!!selectedProvider}
          onClose={() => setSelectedProvider(null)}
          title={selectedProvider?.name}
          size="lg"
        >
          {selectedProvider && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left max-h-[80vh] overflow-y-auto pr-1">
              
              {/* Profile Specification */}
              <div className="space-y-6">
                
                {/* Profile Header Card */}
                <div className="flex items-center gap-4 border-b border-slate-150 dark:border-slate-800 pb-4">
                  <img
                    src={selectedProvider.avatar}
                    alt={selectedProvider.name}
                    className="w-16 h-16 rounded-full object-cover ring-4 ring-indigo-50 dark:ring-slate-900"
                  />
                  <div className="space-y-1">
                    <span className="text-sm font-black text-slate-900 dark:text-white block">{selectedProvider.name}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 bg-indigo-50/50 dark:bg-slate-900/60 px-2 py-0.5 rounded uppercase tracking-wider block">
                        {selectedProvider.category}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold flex items-center gap-0.5">
                        <MapPin size={10} /> {selectedProvider.area}, {selectedProvider.city}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-indigo-50 dark:bg-slate-850 rounded-xl text-indigo-600 dark:text-indigo-400 w-fit">
                      {getCategoryIcon(selectedProvider.category)}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{selectedProvider.category} Expert</span>
                      <span className="text-xs font-bold text-slate-500">{selectedProvider.experience} Years Professional Experience</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed pt-2">
                    {selectedProvider.description}
                  </p>
                </div>

                {/* Rating & Rate details & WhatsApp button */}
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Standard Charge</span>
                      <span className="text-base font-black text-slate-905 dark:text-white">{formatPrice(selectedProvider.hourlyRate)}/hr</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Verification Status</span>
                      <span className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded flex items-center gap-1 mt-0.5">
                        <ShieldCheck size={11} /> Verified Partner
                      </span>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${selectedProvider.whatsapp}?text=Hello%20${encodeURIComponent(selectedProvider.name)},%20I%20am%20interested%20in%20hiring%20you%20for%20a%20project%20via%20ServiceHub.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-emerald-650 hover:bg-emerald-700 text-white rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs font-black shadow-sm cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.498 1.45 5.437 1.451 5.58 0 10.121-4.544 10.125-10.13.002-2.707-1.05-5.25-2.96-7.163C17.34 1.4 14.793.35 12.083.35 6.502.35 1.96 4.89 1.957 10.472c-.001 1.84.48 3.636 1.392 5.228L2.24 20.91l5.24-1.376z"/>
                    </svg>
                    Contact via WhatsApp
                  </a>
                </div>

                {/* Work Portfolio Gallery */}
                {selectedProvider.portfolio && selectedProvider.portfolio.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 dark:border-slate-850 pt-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Work Portfolio Gallery</span>
                    <div className="grid grid-cols-3 gap-2">
                      {selectedProvider.portfolio.map((imgUrl, i) => (
                        <a href={imgUrl} target="_blank" rel="noreferrer" key={i} className="block overflow-hidden rounded-xl border border-slate-200/50 dark:border-slate-800/80 hover:opacity-90 transition-all aspect-video">
                          <img src={imgUrl} alt="Work sample" className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add Review Form */}
                <form onSubmit={handleAddReview} className="space-y-3 border-t border-slate-100 dark:border-slate-850 pt-4 select-none">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Submit Client Review</span>
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      required 
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      placeholder="Your Name" 
                      className="px-3 py-2 text-xs rounded-xl border border-slate-202 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none" 
                    />
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(parseInt(e.target.value))}
                      className="p-2 text-xs border border-slate-202 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5)</option>
                      <option value={4}>⭐⭐⭐⭐ (4)</option>
                      <option value={3}>⭐⭐⭐ (3)</option>
                    </select>
                  </div>
                  <textarea 
                    required 
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe your project experience..." 
                    rows={2}
                    className="w-full p-3 text-xs rounded-xl border border-slate-202 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none resize-none" 
                  />
                  <Button variant="secondary" type="submit" className="w-full py-2">
                    Submit Review Comment
                  </Button>
                </form>
              </div>

              {/* Review History feed */}
              <div className="space-y-4 border-l border-slate-100 dark:border-slate-850 pl-0 md:pl-6">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Verified Reviews Feed</span>
                <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                  {selectedProvider.reviews && selectedProvider.reviews.length > 0 ? (
                    selectedProvider.reviews.map((rev) => (
                      <div 
                        key={rev.id} 
                        className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/30 space-y-1.5"
                      >
                        <div className="flex justify-between items-center text-[10px] font-semibold text-slate-500">
                          <span className="text-slate-800 dark:text-slate-200 font-bold">{rev.customerName}</span>
                          <span>{rev.date}</span>
                        </div>
                        <div className="flex items-center text-[10px] text-amber-500 gap-0.5">
                          {[...Array(Math.floor(rev.rating))].map((_, i) => (
                            <Star key={i} size={10} className="fill-amber-500" />
                          ))}
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] text-slate-400">No review commentary posted yet.</p>
                  )}
                </div>
              </div>

            </div>
          )}
        </Modal>

        {/* Booking Creation Dialog */}
        <Modal
          isOpen={!!bookingProvider}
          onClose={() => setBookingProvider(null)}
          title={isBookingSuccess ? 'Booking Successful' : `Book Professional Service`}
          size="sm"
        >
          {bookingProvider && (
            isBookingSuccess ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto shadow-sm">
                  <Check size={24} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Service Booked Successfully</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                    {bookingProvider.name} is scheduled for your service project. Reconcile details inside the booking ledger schedule.
                  </p>
                </div>
                <div className="pt-2">
                  <Button variant="primary" onClick={() => setBookingProvider(null)}>
                    Continue
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateBooking} className="space-y-4 text-left select-none">
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 space-y-1">
                  <p className="text-slate-800 dark:text-slate-200 font-bold">{bookingProvider.name}</p>
                  <p>{bookingProvider.category} • {formatPrice(bookingProvider.hourlyRate)}/hr</p>
                  <p className="text-[10px] text-indigo-650 dark:text-indigo-400 font-bold">* Flat 2-hour minimum slot applies</p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-455">Select Date</label>
                    <input 
                      type="date" 
                      required 
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-202 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-455">Select Time</label>
                    <input 
                      type="time" 
                      required 
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-202 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-455">Project Brief / Job Notes</label>
                    <textarea 
                      required 
                      value={bookingNotes}
                      onChange={(e) => setBookingNotes(e.target.value)}
                      placeholder="Describe leakage, wiring layout, camera count, etc..."
                      rows={3}
                      className="w-full p-3.5 text-xs rounded-xl border border-slate-202 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none resize-none" 
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button variant="primary" type="submit" icon={Check}>
                    Confirm Reservation ({formatPrice(bookingProvider.hourlyRate * 2)} Est.)
                  </Button>
                </div>
              </form>
            )
          )}
        </Modal>

      </div>
    </PageTransition>
  );
}
