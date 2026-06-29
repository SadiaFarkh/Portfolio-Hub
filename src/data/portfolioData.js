import { 
  Calculator, 
  ShoppingBag, 
  TrendingUp, 
  DollarSign, 
  Briefcase,
  Home,
  Github,
  Linkedin,
  Twitter,
  Mail,
  Award,
  Layers,
  Zap,
  ShieldCheck
} from 'lucide-react';

export const NAVIGATION_ITEMS = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Marketplace', path: '/marketplace', icon: Briefcase },
  { label: 'SaaS Store', path: '/store', icon: ShoppingBag },
  { label: 'Estimator', path: '/estimator', icon: Calculator },
  { label: 'Crypto Ledger', path: '/crypto', icon: TrendingUp },
  { label: 'Finance Hub', path: '/finance', icon: DollarSign }
];

export const SOCIAL_LINKS = [
  { name: 'GitHub', url: 'https://github.com', icon: Github },
  { name: 'LinkedIn', url: 'https://linkedin.com', icon: Linkedin },
  { name: 'Twitter', url: 'https://twitter.com', icon: Twitter },
  { name: 'Contact', url: 'mailto:developer@example.com', icon: Mail }
];

export const PORTFOLIO_STATS = [
  { id: 'projects', label: 'Integrated Modules', value: '5 SaaS Apps', suffix: '' },
  { id: 'codebase', label: 'Tech Foundation', value: 'React 19 / Tailwind v4', suffix: '' },
  { id: 'architecture', label: 'State Model', value: 'Context API / LocalStorage', suffix: '' },
  { id: 'coverage', label: 'Linter Cleanliness', value: '100% Oxlint Verified', suffix: '' }
];

export const TECH_CATEGORIES = [
  { id: 'frontend', title: 'Modern Frontend', desc: 'React 19, Vite, Tailwind CSS v4, Framer Motion, Context API' },
  { id: 'state', title: 'Data & Persistence', desc: 'Client-side LocalStorage databases, React Hook Form, state management' },
  { id: 'integrations', title: 'Third-Party APIs', desc: 'Real-time cryptocurrency feeds, PDF contract generators' }
];

export const PORTFOLIO_PROJECTS = [
  {
    id: 'marketplace',
    title: 'Local Service Marketplace',
    desc: 'An enterprise SaaS dashboard for discovering and booking services locally. Engineered with interactive charts, service ratings, and local transaction summaries.',
    icon: Briefcase,
    category: 'Next.js SaaS Dashboard',
    path: '/marketplace',
    color: 'indigo',
    features: ['Service Provider Cards', 'Dynamic Booking System', 'Local Sales Telemetry', 'Active Transaction Registry']
  },
  {
    id: 'store',
    title: 'Perfume Haven',
    desc: 'A premium, high-converting e-commerce storefront for luxury fragrances. Supports real-time cart modifications, discount code systems, checkout panels, and local persistence.',
    icon: ShoppingBag,
    category: 'Retail Storefront',
    path: '/store',
    color: 'emerald',
    features: ['Premium Interactive Storefront', 'Shopping Cart State Manager', 'Customer Checkout Registry', 'Promotional Discount System']
  },
  {
    id: 'estimator',
    title: 'ScopePilot',
    desc: 'Professional Lead Cost Estimator and dynamic Proposal generator. Includes corporate PDF contract creation, digitally-signed agreements, and past proposal records.',
    icon: Calculator,
    category: 'Calculator & B2B Tool',
    path: '/estimator',
    color: 'sky',
    features: ['4-Step Scope Pricing Wizard', 'Real-time Cost Ledger', 'Digital Contract Signature', 'Instant Client PDF Export']
  },
  {
    id: 'crypto',
    title: 'Global Crypto Dashboard',
    desc: 'Real-time cryptocurrency analytics tracking currency fluctuations, historical trendlines, market capitalization rankings, and conversion calculators.',
    icon: TrendingUp,
    category: 'Fintech Dashboard',
    path: '/crypto',
    color: 'amber',
    features: ['Coin Prices Telemetry', 'Dynamic Conversion Calculator', 'Interactive Market Sorting', 'Favorites Persistence Watchlist']
  },
  {
    id: 'finance',
    title: 'Personal Finance Tracker',
    desc: 'A clean, high-performance financial budgeting app. Enables transaction logging, budget constraints, expense distributions, and database clearing.',
    icon: DollarSign,
    category: 'Budgeting & Ledger Tool',
    path: '/finance',
    color: 'purple',
    features: ['Ledger Debit/Credit Logger', 'Visual Category Budgets', 'Active Expense Distribution Charts', 'Clear Database Controls']
  }
];

export const TIMELINE_MILESTONES = [
  {
    date: 'Phase 1',
    title: 'Project Architecture Scaffolding',
    desc: 'Established React 19 + Tailwind v4 structure, context providers, and core project setup.',
    icon: Layers
  },
  {
    date: 'Phase 2',
    title: 'Design System & Component Assembly',
    desc: 'Created reusable buttons, cards, modals, loaders, and accessibility tools.',
    icon: Zap
  },
  {
    date: 'Phase 3',
    title: 'Routing & Navigation Layout',
    desc: 'Wired React Router transitions, scroll restoration, and navigation shell.',
    icon: ShieldCheck
  },
  {
    date: 'Phase 4-8',
    title: 'SaaS Dashboard Modules Integration',
    desc: 'Merged Marketplace, Storefront, Scope Estimator, Crypto tracker, and Personal Finance ledger pages.',
    icon: Award
  }
];
