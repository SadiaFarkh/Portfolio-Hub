# 🚀 Portfolio Hub

A production-quality **React SaaS Portfolio Application** that combines five complete, fully-functional micro-applications into one unified premium dashboard. Built with modern web technologies and designed to showcase professional frontend engineering skills.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-FF0055?logo=framer&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

### 🏠 Homepage & Portal Hub
- Premium hero section with animated branding tagline
- Interactive project cards with category filter ribbons
- Statistics dashboard with aggregated portfolio metrics
- Tech stack panels & development timeline
- Real-time search across all projects

### 📊 ScopePilot — Lead Cost Estimator
- Multi-step pricing calculator wizard
- Digital contract & signature generator
- PDF proposal compiler with instant download
- Dynamic cost breakdowns by service tier

### 🛍️ Perfume Haven — SaaS Storefront
- Product catalog with category tabs, sorting & keyword search
- Quick-view product detail modals with longevity meters
- LocalStorage-persistent shopping cart & wishlist
- Multi-step checkout wizard (Delivery → Payment → Confirmation)
- Coupon code validation (`HAVEN15` for 15% off)

### 💰 Global Crypto Dashboard
- Real-time cryptocurrency data via CoinGecko API
- Cached fallback data for rate-limited scenarios
- Interactive coin sorting tables & search
- Watchlist management with LocalStorage
- Coin-to-fiat conversion calculator (USD/EUR/GBP)
- Inline SVG sparkline performance charts

### 💳 Personal Finance Tracker
- Income & expense transaction logger
- Category-based budget allocation with progress bars
- Inflow/Outflow/Net balance indicators
- Transaction ledger with search, filter & sorting
- LocalStorage data persistence

### 🔧 ServiceHub Marketplace
- Verified service provider directory
- Provider profile modals with reviews
- Star rating submission system
- Booking scheduler with date management
- Category & location-based filtering

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 19+ |
| **Build Tool** | Vite 8 |
| **Routing** | React Router v6 |
| **Styling** | Tailwind CSS v4 |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **Forms** | React Hook Form |
| **State** | React Context API |
| **Storage** | LocalStorage |
| **SEO** | React Helmet Async |
| **Linter** | OxLint |

---

## 📂 Folder Structure

```
Portfolio Hub/
├── public/                  # Static assets
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Button.jsx       # Multi-variant button
│   │   ├── Card.jsx         # Glassmorphic card
│   │   ├── Modal.jsx        # Focus-trapping modal
│   │   ├── Input.jsx        # Themed input fields
│   │   ├── Loader.jsx       # Loading spinner
│   │   ├── EmptyState.jsx   # Empty state placeholder
│   │   ├── SEOHead.jsx      # Helmet SEO wrapper
│   │   ├── Navbar.jsx       # Responsive navigation
│   │   └── Footer.jsx       # Site footer
│   ├── context/
│   │   └── ThemeContext.jsx  # Light/Dark mode provider
│   ├── data/
│   │   ├── projects.js      # Project catalog config
│   │   ├── storeData.js     # Perfume Haven products
│   │   ├── estimatorData.js # ScopePilot pricing tiers
│   │   ├── financeData.js   # Finance categories & budgets
│   │   └── marketplaceData.js # Service providers
│   ├── hooks/               # Custom React hooks
│   ├── pages/
│   │   ├── Home.jsx         # Landing page
│   │   ├── StorePage.jsx    # E-commerce storefront
│   │   ├── EstimatorPage.jsx # Cost calculator
│   │   ├── CryptoPage.jsx   # Crypto dashboard
│   │   ├── FinancePage.jsx  # Finance tracker
│   │   ├── MarketplacePage.jsx # Service marketplace
│   │   └── NotFound.jsx     # 404 page
│   ├── services/
│   │   └── coingecko.js     # API service layer
│   ├── App.jsx              # Root component
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles & Tailwind
├── design-system/           # UI/UX design tokens
├── index.html               # HTML entry
├── vite.config.js           # Vite configuration
├── package.json             # Dependencies & scripts
├── gemini.md                # Development roadmap
└── README.md                # This file
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+ installed
- **npm** v9+ installed

### Installation

```bash
# Clone the repository
git clone https://github.com/SadiaFarkh/Portfolio-Hub.git

# Navigate to project directory
cd Portfolio-Hub

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Lint Check

```bash
npm run lint
```

---

## 🌐 Deployment

### Vercel (Recommended)

1. Push the project to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import the GitHub repository
4. Vercel auto-detects Vite — click **Deploy**
5. Your app is live! 🎉

### Netlify

1. Run `npm run build`
2. Drag the `dist/` folder to [netlify.com/drop](https://app.netlify.com/drop)

---

## 🎨 Design System

This project follows a curated design system generated via the **UI/UX Pro Max** skill:

| Token | Value |
|-------|-------|
| **Primary** | `#4F46E5` (Indigo) |
| **Secondary** | `#6366F1` |
| **CTA/Accent** | `#F97316` (Orange) |
| **Heading Font** | Archivo |
| **Body Font** | Space Grotesk |
| **Style** | Flat Design with Glassmorphism |

---

## ♿ Accessibility

- WCAG AA/AAA contrast compliance
- Keyboard navigation with visible focus states
- ARIA landmarks and labels on all interactive elements
- Focus trapping on modal dialogs
- `Escape` key to close modals
- Screen reader friendly forms

---

## 📈 Future Improvements

- [ ] Add user authentication (Firebase/Supabase)
- [ ] Backend API integration for real data persistence
- [ ] Unit & integration tests with Vitest
- [ ] PWA support with offline capability
- [ ] Email notification system for bookings
- [ ] Advanced analytics dashboard with D3.js charts
- [ ] Multi-language (i18n) support

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👩‍💻 Author

**Sadia Farkh**
- 📧 sadiafarkh@gmail.com
- 🔗 [GitHub](https://github.com/SadiaFarkh)

---

> Built with ❤️ using React, Vite, Tailwind CSS & Framer Motion
