import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  TrendingUp, 
  Star, 
  RefreshCw, 
  ArrowUpRight, 
  ArrowDownRight, 
  Coins, 
  AlertCircle,
  Info
} from 'lucide-react';

import { fetchCoinsMarket, fetchTrendingCoins } from '../services/coingecko';
import SEO from '../components/SEO';
import PageTransition from '../components/PageTransition';
import Button from '../components/Button';
import Card from '../components/Card';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

// Fallback data in case CoinGecko API rate limits us (which happens often for public APIs)
const FALLBACK_COINS = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', market_cap_rank: 1, current_price: 94250.00, price_change_percentage_24h: 2.45, total_volume: 45000000000, market_cap: 1850000000000, sparkline_in_7d: { price: [92000, 92500, 93000, 92800, 93500, 94000, 94250] } },
  { id: 'ethereum', name: 'Ethereum', symbol: 'eth', market_cap_rank: 2, current_price: 3280.00, price_change_percentage_24h: -1.25, total_volume: 22000000000, market_cap: 395000000000, sparkline_in_7d: { price: [3350, 3320, 3300, 3290, 3270, 3260, 3280] } },
  { id: 'solana', name: 'Solana', symbol: 'sol', market_cap_rank: 3, current_price: 218.40, price_change_percentage_24h: 5.82, total_volume: 8500000000, market_cap: 102000000000, sparkline_in_7d: { price: [201, 204, 208, 212, 215, 216, 218.4] } },
  { id: 'ripple', name: 'Ripple', symbol: 'xrp', market_cap_rank: 4, current_price: 1.12, price_change_percentage_24h: -0.65, total_volume: 3800000000, market_cap: 64000000000, sparkline_in_7d: { price: [1.14, 1.13, 1.11, 1.10, 1.12, 1.11, 1.12] } },
  { id: 'cardano', name: 'Cardano', symbol: 'ada', market_cap_rank: 5, current_price: 0.59, price_change_percentage_24h: 0.42, total_volume: 1200000000, market_cap: 21000000000, sparkline_in_7d: { price: [0.58, 0.59, 0.58, 0.57, 0.59, 0.58, 0.59] } },
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'doge', market_cap_rank: 6, current_price: 0.385, price_change_percentage_24h: 12.45, total_volume: 5600000000, market_cap: 54000000000, sparkline_in_7d: { price: [0.34, 0.35, 0.33, 0.36, 0.37, 0.38, 0.385] } },
  { id: 'polkadot', name: 'Polkadot', symbol: 'dot', market_cap_rank: 7, current_price: 5.85, price_change_percentage_24h: 1.18, total_volume: 450000000, market_cap: 8200000000, sparkline_in_7d: { price: [5.75, 5.78, 5.80, 5.82, 5.81, 5.83, 5.85] } },
  { id: 'avalanche-2', name: 'Avalanche', symbol: 'avax', market_cap_rank: 8, current_price: 32.80, price_change_percentage_24h: 4.52, total_volume: 980000000, market_cap: 14500000000, sparkline_in_7d: { price: [31.2, 31.5, 32.0, 31.8, 32.4, 32.6, 32.8] } }
];

export default function CryptoPage() {
  const [coins, setCoins] = useState(FALLBACK_COINS);
  const [trending, setTrending] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRateLimited, setIsRateLimited] = useState(false);
  
  // Watchlist LocalStorage
  const [watchlist, setWatchlist] = useState(() => {
    return JSON.parse(localStorage.getItem('ph_crypto_watchlist')) || ['bitcoin', 'ethereum', 'solana'];
  });
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'watchlist'

  // Calculator States
  const [calcCoinId, setCalcCoinId] = useState('bitcoin');
  const [calcCoinQty, setCalcCoinQty] = useState('1');
  const [calcFiatValue, setCalcFiatValue] = useState('');
  const [calcCurrency, setCalcCurrency] = useState('usd'); // 'usd', 'eur', 'gbp'

  // Sync watchlist
  useEffect(() => {
    localStorage.setItem('ph_crypto_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  // Load telemetry
  const loadCryptoData = async () => {
    setIsLoading(true);
    setIsRateLimited(false);
    try {
      // 1. Fetch live markets
      const marketData = await fetchCoinsMarket();
      setCoins(marketData);
      setIsLive(true);
      
      // 2. Fetch trending
      try {
        const trendingData = await fetchTrendingCoins();
        setTrending(trendingData.slice(0, 4));
      } catch {
        // Trending fail is optional, ignore
      }
    } catch (error) {
      setIsLive(false);
      if (error.message === 'API_RATE_LIMIT') {
        setIsRateLimited(true);
      }
      setCoins(FALLBACK_COINS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCryptoData();
  }, []);

  // Filtered Coins list
  const filteredCoins = useMemo(() => {
    return coins.filter(coin => {
      const matchesTab = activeTab === 'all' || watchlist.includes(coin.id);
      const matchesSearch = 
        coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [coins, searchQuery, activeTab, watchlist]);

  // Watchlist toggle
  const toggleWatchlist = (id) => {
    if (watchlist.includes(id)) {
      setWatchlist(watchlist.filter(wId => wId !== id));
    } else {
      setWatchlist([...watchlist, id]);
    }
  };

  // Calculator logic: Coin to Fiat
  const activeCalcCoin = useMemo(() => {
    return coins.find(c => c.id === calcCoinId) || coins[0];
  }, [coins, calcCoinId]);

  useEffect(() => {
    if (activeCalcCoin) {
      const price = activeCalcCoin.current_price;
      const qty = parseFloat(calcCoinQty) || 0;
      let multiplier = 1;
      if (calcCurrency === 'eur') multiplier = 0.92;
      if (calcCurrency === 'gbp') multiplier = 0.79;
      if (calcCurrency === 'cad') multiplier = 1.36;
      if (calcCurrency === 'aud') multiplier = 1.50;
      if (calcCurrency === 'jpy') multiplier = 161.0;
      if (calcCurrency === 'inr') multiplier = 83.5;
      if (calcCurrency === 'aed') multiplier = 3.67;
      if (calcCurrency === 'pkr') multiplier = 280.0;
      setCalcFiatValue((price * qty * multiplier).toFixed(2));
    }
  }, [calcCoinQty, activeCalcCoin, calcCurrency]);

  const handleFiatChange = (val) => {
    setCalcFiatValue(val);
    const fiatVal = parseFloat(val) || 0;
    if (activeCalcCoin) {
      const price = activeCalcCoin.current_price;
      let multiplier = 1;
      if (calcCurrency === 'eur') multiplier = 0.92;
      if (calcCurrency === 'gbp') multiplier = 0.79;
      if (calcCurrency === 'cad') multiplier = 1.36;
      if (calcCurrency === 'aud') multiplier = 1.50;
      if (calcCurrency === 'jpy') multiplier = 161.0;
      if (calcCurrency === 'inr') multiplier = 83.5;
      if (calcCurrency === 'aed') multiplier = 3.67;
      if (calcCurrency === 'pkr') multiplier = 280.0;
      const resultCoin = price > 0 ? (fiatVal / (price * multiplier)) : 0;
      setCalcCoinQty(resultCoin.toFixed(6));
    }
  };

  // Sparkline Chart SVG generator
  const drawSparkline = (prices, isPositive) => {
    if (!prices || prices.length < 2) return null;
    
    const width = 100;
    const height = 40;
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min === 0 ? 1 : max - min;

    const points = prices.map((price, idx) => {
      const x = (idx / (prices.length - 1)) * width;
      const y = height - ((price - min) / range) * height;
      return `${x},${y}`;
    }).join(' ');

    const strokeColor = isPositive ? '#22c55e' : '#ef4444';

    return (
      <svg width={width} height={height} className="overflow-visible select-none">
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          points={points}
        />
      </svg>
    );
  };

  return (
    <PageTransition>
      <SEO title="Real-Time Crypto Telemetry" />
      <div className="space-y-8 pb-12 select-none relative text-left">
        
        {/* Connection warning banner if rate limited */}
        {!isLive && (
          <div className="bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/20 text-amber-700 dark:text-amber-400 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-semibold glow-crypto">
            <div className="flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>
                {isRateLimited 
                  ? "CoinGecko Free API limit exceeded. Serving cached local telemetry." 
                  : "API Offline or connection error. Loaded fallback cryptocurrency database."}
              </span>
            </div>
            <Button variant="glass" size="sm" onClick={loadCryptoData} className="flex items-center gap-1.5 py-1 text-[10px]">
              <RefreshCw size={10} className="animate-spin-slow" /> Retry Live Fetch
            </Button>
          </div>
        )}

        {/* Global branding header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Coins className="text-amber-600 dark:text-amber-500" />
              Global Crypto Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Real-time prices, percentage trends, and 7-day sparkline performance.
            </p>
          </div>
          <Button variant="secondary" onClick={loadCryptoData} disabled={isLoading} icon={RefreshCw}>
            Refresh Prices
          </Button>
        </div>

        {/* Live conversion and trending wrapper */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Real-time convertor - span 8 cols */}
          <div className="lg:col-span-8">
            <Card padding="md" className="h-full flex flex-col justify-between space-y-4 glow-primary border border-slate-205 dark:border-slate-800/80">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
                  <Coins size={14} className="text-indigo-600" />
                  Asset Convertor Calculator
                </h3>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Convert digital assets to fiat values based on current exchange listings.
                </p>
              </div>

              {/* Calculator Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                {/* Select coin */}
                <div className="sm:col-span-4 space-y-1 text-left">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Crypto Asset</label>
                  <select
                    value={calcCoinId}
                    onChange={(e) => setCalcCoinId(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    {coins.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.symbol.toUpperCase()})</option>
                    ))}
                  </select>
                </div>

                {/* Coin value input */}
                <div className="sm:col-span-3 space-y-1 text-left">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Amount</label>
                  <input
                    type="number"
                    value={calcCoinQty}
                    onChange={(e) => setCalcCoinQty(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold outline-none"
                  />
                </div>

                {/* Equal symbol */}
                <div className="sm:col-span-1 text-center font-bold text-slate-400 pt-3">
                  =
                </div>

                {/* Fiat value input */}
                <div className="sm:col-span-4 space-y-1 text-left">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Fiat Value</label>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      value={calcFiatValue}
                      onChange={(e) => handleFiatChange(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold outline-none"
                    />
                    <select
                      value={calcCurrency}
                      onChange={(e) => setCalcCurrency(e.target.value)}
                      className="p-2 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                    >
                      <option value="usd">USD ($)</option>
                      <option value="eur">EUR (€)</option>
                      <option value="gbp">GBP (£)</option>
                      <option value="cad">CAD (C$)</option>
                      <option value="aud">AUD (A$)</option>
                      <option value="jpy">JPY (¥)</option>
                      <option value="inr">INR (₹)</option>
                      <option value="aed">AED (Dirham)</option>
                      <option value="pkr">PKR (Rs.)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Rate tag */}
              {activeCalcCoin && (
                <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold border-t border-slate-100 dark:border-slate-850 pt-3">
                  <Info size={11} />
                  <span>
                    1 {activeCalcCoin.symbol.toUpperCase()} = ${activeCalcCoin.current_price.toLocaleString()} USD
                  </span>
                </div>
              )}
            </Card>
          </div>

          {/* Trending coins - span 4 cols */}
          <div className="lg:col-span-4">
            <Card padding="md" className="h-full flex flex-col justify-between space-y-4 border border-slate-200/40 dark:border-slate-800/40">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-55 flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-amber-500 animate-pulse" />
                  Trending Search Queries
                </h3>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Highly researched coins by global community users.
                </p>
              </div>

              {/* Trending list */}
              <div className="space-y-2">
                {trending.length > 0 ? (
                  trending.map(({ item }) => (
                    <div 
                      key={item.coin_id} 
                      className="flex items-center justify-between bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/30 text-xs font-semibold"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold text-slate-400">#{item.market_cap_rank || 'N/A'}</span>
                        <span className="text-slate-800 dark:text-slate-200 block">{item.name}</span>
                        <span className="text-[9px] text-slate-400 font-mono">({item.symbol})</span>
                      </div>
                      <span className="text-[10px] text-amber-505 font-bold">Score: #{item.score}</span>
                    </div>
                  ))
                ) : (
                  FALLBACK_COINS.slice(0, 3).map((item) => (
                    <div 
                      key={item.id} 
                      className="flex items-center justify-between bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/30 text-xs font-semibold"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold text-slate-400">#{item.market_cap_rank}</span>
                        <span className="text-slate-800 dark:text-slate-200">{item.name}</span>
                      </div>
                      <span className="text-[10px] text-emerald-650 font-bold">Trending</span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

        </div>

        {/* Tab Selection Filter */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-slate-202 dark:border-slate-800/50 pb-6 pt-4">
          <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1.5 rounded-xl border border-slate-200/30 dark:border-slate-800/30 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-grow sm:flex-grow-0 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-white dark:bg-slate-800 text-indigo-650 dark:text-indigo-400 shadow-sm border border-slate-200/30 dark:border-slate-700/50'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              All Telemetry List
            </button>
            <button
              onClick={() => setActiveTab('watchlist')}
              className={`flex-grow sm:flex-grow-0 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'watchlist'
                  ? 'bg-white dark:bg-slate-800 text-indigo-650 dark:text-indigo-400 shadow-sm border border-slate-200/30 dark:border-slate-700/50'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Star size={11} className="fill-amber-500 text-amber-500" /> Watchlist
            </button>
          </div>

          {/* Table Search Input */}
          <div className="relative w-full sm:max-w-xs">
            <Search size={14} className="absolute left-3.5 top-3.5 text-slate-450 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Search coin name or ticker symbol..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 bg-white dark:bg-slate-900 text-slate-905 dark:text-slate-100 font-medium"
            />
          </div>
        </div>

        {/* Cryptocurrencies Table Listing */}
        {isLoading ? (
          <Loader type="spinner" />
        ) : filteredCoins.length > 0 ? (
          <div className="overflow-x-auto rounded-3xl border border-slate-200/50 dark:border-slate-800/60 bg-white dark:bg-[#080d1a]/20 shadow-sm">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/20 text-slate-400 uppercase tracking-widest text-[9px] select-none">
                  <th className="py-4 px-6 w-12 text-center">Fav</th>
                  <th className="py-4 px-4 w-12 text-center">Rank</th>
                  <th className="py-4 px-4">Name</th>
                  <th className="py-4 px-4 text-right">Live Price</th>
                  <th className="py-4 px-4 text-right">24h Change</th>
                  <th className="py-4 px-6 text-center">7d Sparkline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {filteredCoins.map((coin) => {
                  const isPositive = coin.price_change_percentage_24h >= 0;
                  const isFav = watchlist.includes(coin.id);
                  const priceArray = coin.sparkline_in_7d?.price || [];

                  return (
                    <tr 
                      key={coin.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors"
                    >
                      {/* Favorite star */}
                      <td className="py-4.5 px-6 text-center">
                        <button 
                          onClick={() => toggleWatchlist(coin.id)}
                          className="text-slate-350 hover:text-amber-500 dark:hover:text-amber-500 transition-colors cursor-pointer"
                        >
                          <Star 
                            size={14} 
                            className={isFav ? 'fill-amber-500 text-amber-500' : ''} 
                          />
                        </button>
                      </td>

                      {/* Market cap Rank */}
                      <td className="py-4.5 px-4 text-center font-bold text-slate-400">
                        #{coin.market_cap_rank}
                      </td>

                      {/* Coin Identity */}
                      <td className="py-4.5 px-4">
                        <div className="flex items-center gap-2.5 text-left">
                          <div>
                            <span className="font-bold text-slate-900 dark:text-slate-100 block leading-tight">{coin.name}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono mt-0.5 block">{coin.symbol}</span>
                          </div>
                        </div>
                      </td>

                      {/* Live listing price */}
                      <td className="py-4.5 px-4 text-right font-black text-slate-800 dark:text-slate-200">
                        ${coin.current_price >= 1 ? coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : coin.current_price.toFixed(6)}
                      </td>

                      {/* 24h percentage changes */}
                      <td className="py-4.5 px-4 text-right font-bold">
                        <span className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[10px] ${
                          isPositive 
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-405' 
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-455'
                        }`}>
                          {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                          {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                        </span>
                      </td>

                      {/* Sparkline chart SVG */}
                      <td className="py-4.5 px-6 text-center flex justify-center items-center">
                        {drawSparkline(priceArray, isPositive)}
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState 
            title="Watchlist Empty" 
            desc="You do not have any favorited crypto assets on your watch list. Toggle the star icon on coins to save them."
          >
            <Button variant="secondary" size="sm" onClick={() => setActiveTab('all')}>
              Show All Coins
            </Button>
          </EmptyState>
        )}

      </div>
    </PageTransition>
  );
}
