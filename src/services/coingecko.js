// CoinGecko Free API Integration Service
const BASE_URL = 'https://api.coingecko.com/api/v3';

// Cache configuration to respect CoinGecko Free API rate limits (30 requests/min)
const CACHE_DURATION = 60 * 1000; // 1 minute cache
const cache = {
  markets: null,
  marketsTimestamp: 0,
  global: null,
  globalTimestamp: 0,
  trending: null,
  trendingTimestamp: 0,
};

export async function fetchCoinsMarket(vsCurrency = 'usd', perPage = 100) {
  const now = Date.now();
  if (cache.markets && (now - cache.marketsTimestamp < CACHE_DURATION)) {
    return cache.markets;
  }

  const response = await fetch(
    `${BASE_URL}/coins/markets?vs_currency=${vsCurrency}&order=market_cap_desc&per_page=${perPage}&page=1&sparkline=true&price_change_percentage=24h`
  );

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('API_RATE_LIMIT');
    }
    throw new Error('NETWORK_ERROR');
  }

  const data = await response.json();
  cache.markets = data;
  cache.marketsTimestamp = now;
  return data;
}

export async function fetchGlobalStats() {
  const now = Date.now();
  if (cache.global && (now - cache.globalTimestamp < CACHE_DURATION)) {
    return cache.global;
  }

  const response = await fetch(`${BASE_URL}/global`);

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('API_RATE_LIMIT');
    }
    throw new Error('NETWORK_ERROR');
  }

  const { data } = await response.json();
  cache.global = data;
  cache.globalTimestamp = now;
  return data;
}

export async function fetchTrendingCoins() {
  const now = Date.now();
  if (cache.trending && (now - cache.trendingTimestamp < CACHE_DURATION)) {
    return cache.trending;
  }

  const response = await fetch(`${BASE_URL}/search/trending`);

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('API_RATE_LIMIT');
    }
    throw new Error('NETWORK_ERROR');
  }

  const data = await response.json();
  cache.trending = data.coins; // array of trending coins
  cache.trendingTimestamp = now;
  return data.coins;
}
