import React from 'react';
import { Helmet } from 'react-helmet-async';

export default function SEO({ 
  title, 
  description = 'A premium React portfolio hub showcasing enterprise SaaS tools, retail storefronts, finance tracking, and real-time cryptocurrency telemetry.',
  keywords = 'portfolio, react, next.js, vite, tailwind css, crypto tracker, cost estimator, budget tracker, storefront'
}) {
  const fullTitle = `${title} | Portfolio Hub`;
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
    </Helmet>
  );
}
