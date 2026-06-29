import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import MarketplacePage from './pages/MarketplacePage';
import StorePage from './pages/StorePage';
import EstimatorPage from './pages/EstimatorPage';
import CryptoPage from './pages/CryptoPage';
import FinancePage from './pages/FinancePage';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="marketplace" element={<MarketplacePage />} />
          <Route path="store" element={<StorePage />} />
          <Route path="estimator" element={<EstimatorPage />} />
          <Route path="crypto" element={<CryptoPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
