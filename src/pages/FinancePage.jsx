import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Minus,
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Search, 
  Calendar,
  BarChart3,
  Layers,
  Settings,
  Activity,
  FileText,
  Check,
  AlertTriangle,
  RefreshCw,
  Copy,
  Edit3,
  Sparkles,
  CreditCard,
  Target
} from 'lucide-react';

import SEO from '../components/SEO';
import PageTransition from '../components/PageTransition';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

// Possible Currency Options
const CURRENCY_OPTIONS = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'PKR', symbol: 'Rs.', name: 'Pakistani Rupee' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'AED', symbol: 'AED ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: 'SR ', name: 'Saudi Riyal' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' }
];

// Mock Datasets (available for 'Load Samples' trigger only)
const SAMPLE_TRANSACTIONS = [
  { id: 'tx-1', title: 'Monthly Salary', amount: 4800, type: 'income', category: 'Salary', date: '2026-06-01', paymentMethod: 'Bank Transfer' },
  { id: 'tx-2', title: 'House rent payment', amount: 1500, type: 'expense', category: 'Rent/Housing', date: '2026-06-02', paymentMethod: 'Bank Transfer' },
  { id: 'tx-3', title: 'Whole Foods Groceries', amount: 280, type: 'expense', category: 'Groceries', date: '2026-06-05', paymentMethod: 'Credit Card' },
  { id: 'tx-4', title: 'Bespoke UI Design client', amount: 1200, type: 'income', category: 'Freelance', date: '2026-06-10', paymentMethod: 'Bank Transfer' },
  { id: 'tx-5', title: 'Auberge Dining Out', amount: 145, type: 'expense', category: 'Dining Out', date: '2026-06-12', paymentMethod: 'Apple Pay' },
  { id: 'tx-6', title: 'Electric utility bill', amount: 95, type: 'expense', category: 'Utilities', date: '2026-06-15', paymentMethod: 'Debit Card' }
];

const SAMPLE_BUDGETS = {
  'Rent/Housing': 1600,
  'Groceries': 500,
  'Dining Out': 300,
  'Shopping': 400
};

const SAMPLE_GOALS = [
  { id: 'g-1', name: 'New MacBook Pro', targetAmount: 2000, currentAmount: 850, deadline: '2026-12-31' },
  { id: 'g-2', name: 'Emergency fund', targetAmount: 5000, currentAmount: 1500, deadline: '2026-10-31' }
];

const SAMPLE_BILLS = [
  { id: 'b-1', title: 'Netflix Premium', amount: 15.49, category: 'Entertainment', dueDate: '2026-07-05', status: 'pending' },
  { id: 'b-2', title: 'Gym Membership', amount: 50.00, category: 'Entertainment', dueDate: '2026-07-10', status: 'pending' },
  { id: 'b-3', title: 'Internet Fiber', amount: 80.00, category: 'Utilities', dueDate: '2026-07-15', status: 'pending' }
];

export default function FinancePage() {
  // App view tabs state
  const [activeTab, setActiveTab] = useState('overview');

  // Ledger Databases (LocalStorage backed, empty by default for a clean slate)
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_finance_txs')) || [];
    } catch {
      return [];
    }
  });
  
  const [budgets, setBudgets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_finance_budgets')) || {};
    } catch {
      return {};
    }
  });

  const [goals, setGoals] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_finance_goals')) || [];
    } catch {
      return [];
    }
  });

  const [bills, setBills] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_finance_bills')) || [];
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_finance_settings')) || {
        userName: 'Alexander',
        monthlyIncomeTarget: 5000,
        currencySymbol: '$',
        currencyCode: 'USD'
      };
    } catch {
      return {
        userName: 'Alexander',
        monthlyIncomeTarget: 5000,
        currencySymbol: '$',
        currencyCode: 'USD'
      };
    }
  });

  const [categories, setCategories] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_finance_categories')) || [
        'Salary', 'Freelance', 'Investments', 'Rent/Housing', 'Groceries', 'Dining Out', 'Transport', 'Utilities', 'Entertainment', 'Shopping'
      ];
    } catch {
      return [
        'Salary', 'Freelance', 'Investments', 'Rent/Housing', 'Groceries', 'Dining Out', 'Transport', 'Utilities', 'Entertainment', 'Shopping'
      ];
    }
  });

  const [paymentMethods, setPaymentMethods] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ph_finance_pay_methods')) || [
        'Bank Transfer', 'Credit Card', 'Debit Card', 'Cash', 'Apple Pay'
      ];
    } catch {
      return [
        'Bank Transfer', 'Credit Card', 'Debit Card', 'Cash', 'Apple Pay'
      ];
    }
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('ph_finance_txs', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('ph_finance_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('ph_finance_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('ph_finance_bills', JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    localStorage.setItem('ph_finance_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('ph_finance_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('ph_finance_pay_methods', JSON.stringify(paymentMethods));
  }, [paymentMethods]);

  // Transaction Form states
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState('expense');
  const [txCategory, setTxCategory] = useState('Groceries');
  const [txDate, setTxDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [txMethod, setTxMethod] = useState('Credit Card');

  // Budget Form states
  const [budgetCategory, setBudgetCategory] = useState('Rent/Housing');
  const [budgetLimit, setBudgetLimit] = useState('');

  // Goal Form states
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState(() => new Date().toISOString().split('T')[0]);
  const [contributionAmount, setContributionAmount] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState(null);

  // Bill Form states
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billCategory, setBillCategory] = useState('Rent/Housing');
  const [billDueDate, setBillDueDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Settings inputs
  const [userNameInput, setUserNameInput] = useState(settings.userName);
  const [monthlyTargetInput, setMonthlyTargetInput] = useState(settings.monthlyIncomeTarget);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [newMethodInput, setNewMethodInput] = useState('');

  // Modal triggers
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  // Search/Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  // Sync category selector when logger type changes
  useEffect(() => {
    const isIncome = txType === 'income';
    if (isIncome) {
      if (categories.includes('Salary')) setTxCategory('Salary');
      else if (categories.length > 0) setTxCategory(categories[0]);
    } else {
      if (categories.includes('Groceries')) setTxCategory('Groceries');
      else if (categories.length > 0) setTxCategory(categories[0]);
    }
  }, [txType, categories]);

  // Currency Formatter
  const formatPrice = (value) => {
    return `${settings.currencySymbol}${value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // Aggregate values calculations
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach(t => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    const balance = income - expense;
    return { income, expense, balance };
  }, [transactions]);

  // Calculate actual category spends
  const categorySpends = useMemo(() => {
    const spends = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        spends[t.category] = (spends[t.category] || 0) + t.amount;
      }
    });
    return spends;
  }, [transactions]);

  // Action handlers
  const handleAddTransaction = (e) => {
    e.preventDefault();
    const amountVal = parseFloat(txAmount);
    if (!txTitle.trim() || isNaN(amountVal) || amountVal <= 0) return;

    const newTx = {
      id: `tx-${Date.now()}`,
      title: txTitle.trim(),
      amount: amountVal,
      type: txType,
      category: txCategory,
      date: txDate,
      paymentMethod: txMethod
    };

    setTransactions([newTx, ...transactions]);
    setTxTitle('');
    setTxAmount('');
    setIsAddTxModalOpen(false);
  };

  const handleDeleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const handleDuplicateTransaction = (id) => {
    const original = transactions.find(t => t.id === id);
    if (!original) return;
    const duplicated = {
      ...original,
      id: `tx-${Date.now()}`,
      title: `${original.title} (Copy)`,
      date: new Date().toISOString().split('T')[0]
    };
    setTransactions([duplicated, ...transactions]);
  };

  const handleEditTransactionSubmit = (e) => {
    e.preventDefault();
    if (!editingTx) return;
    const amountVal = parseFloat(editingTx.amount);
    if (!editingTx.title.trim() || isNaN(amountVal) || amountVal <= 0) return;

    setTransactions(transactions.map(t => t.id === editingTx.id ? { ...editingTx, amount: amountVal } : t));
    setEditingTx(null);
  };

  const handleSetBudget = (e) => {
    e.preventDefault();
    const limitVal = parseFloat(budgetLimit);
    if (isNaN(limitVal) || limitVal <= 0) return;

    setBudgets({
      ...budgets,
      [budgetCategory]: limitVal
    });
    setBudgetLimit('');
  };

  const handleDeleteBudget = (catName) => {
    const updated = { ...budgets };
    delete updated[catName];
    setBudgets(updated);
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    const targetVal = parseFloat(goalTarget);
    if (!goalName.trim() || isNaN(targetVal) || targetVal <= 0) return;

    const newGoal = {
      id: `g-${Date.now()}`,
      name: goalName.trim(),
      targetAmount: targetVal,
      currentAmount: 0,
      deadline: goalDeadline
    };

    setGoals([...goals, newGoal]);
    setGoalName('');
    setGoalTarget('');
  };

  const handleContributeGoalSubmit = (e) => {
    e.preventDefault();
    const amt = parseFloat(contributionAmount);
    if (isNaN(amt) || amt <= 0 || !selectedGoalId) return;

    setGoals(prev => prev.map(g => g.id === selectedGoalId ? { ...g, currentAmount: g.currentAmount + amt } : g));
    
    const targetGoal = goals.find(g => g.id === selectedGoalId);
    const newTx = {
      id: `tx-${Date.now()}`,
      title: `Contribution: ${targetGoal?.name || 'Savings Goal'}`,
      amount: amt,
      type: 'expense',
      category: 'Investments',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'Bank Transfer'
    };
    setTransactions(prev => [newTx, ...prev]);

    setContributionAmount('');
    setSelectedGoalId(null);
    setIsContributionModalOpen(false);
  };

  const handleDeleteGoal = (id) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const handleAddBill = (e) => {
    e.preventDefault();
    const amountVal = parseFloat(billAmount);
    if (!billTitle.trim() || isNaN(amountVal) || amountVal <= 0) return;

    const newBill = {
      id: `bill-${Date.now()}`,
      title: billTitle.trim(),
      amount: amountVal,
      category: billCategory,
      dueDate: billDueDate,
      status: 'pending'
    };

    setBills([...bills, newBill]);
    setBillTitle('');
    setBillAmount('');
  };

  const handlePayBill = (id) => {
    const targetBill = bills.find(b => b.id === id);
    if (!targetBill || targetBill.status === 'paid') return;

    setBills(prev => prev.map(b => b.id === id ? { ...b, status: 'paid' } : b));
    
    const newTx = {
      id: `tx-${Date.now()}`,
      title: `Paid Bill: ${targetBill.title}`,
      amount: targetBill.amount,
      type: 'expense',
      category: targetBill.category,
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'Debit Card'
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const handleDeleteBill = (id) => {
    setBills(bills.filter(b => b.id !== id));
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const targetVal = parseFloat(monthlyTargetInput);
    if (isNaN(targetVal) || targetVal <= 0) return;

    setSettings({
      ...settings,
      userName: userNameInput.trim(),
      monthlyIncomeTarget: targetVal
    });
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    const cat = newCategoryInput.trim();
    if (cat && !categories.includes(cat)) {
      setCategories([...categories, cat]);
      setNewCategoryInput('');
    }
  };

  const handleAddPaymentMethod = (e) => {
    e.preventDefault();
    const m = newMethodInput.trim();
    if (m && !paymentMethods.includes(m)) {
      setPaymentMethods([...paymentMethods, m]);
      setNewMethodInput('');
    }
  };

  const handleClearAll = () => {
    if (confirm('Clear all local transactions, budgets, savings goals, and scheduled bills?')) {
      setTransactions([]);
      setBudgets({});
      setGoals([]);
      setBills([]);
    }
  };

  const handleLoadSample = () => {
    setTransactions(SAMPLE_TRANSACTIONS);
    setBudgets(SAMPLE_BUDGETS);
    setGoals(SAMPLE_GOALS);
    setBills(SAMPLE_BILLS);
  };

  // Filtered transactions for the ledger tab
  const filteredTransactions = useMemo(() => {
    let list = [...transactions];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.paymentMethod.toLowerCase().includes(q)
      );
    }

    if (selectedType !== 'all') {
      list = list.filter(t => t.type === selectedType);
    }

    if (selectedCategory !== 'all') {
      list = list.filter(t => t.category === selectedCategory);
    }

    if (sortBy === 'date-desc') {
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortBy === 'date-asc') {
      list.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortBy === 'amount-desc') {
      list.sort((a, b) => b.amount - a.amount);
    } else if (sortBy === 'amount-asc') {
      list.sort((a, b) => a.amount - b.amount);
    }

    return list;
  }, [transactions, searchQuery, selectedType, selectedCategory, sortBy]);

  // Statistics properties
  const incomeProgress = useMemo(() => {
    const target = settings.monthlyIncomeTarget || 5000;
    const progress = Math.round((stats.income / target) * 100);
    return Math.min(progress, 100);
  }, [stats.income, settings.monthlyIncomeTarget]);

  const pendingBillsCount = useMemo(() => {
    return bills.filter(b => b.status === 'pending').length;
  }, [bills]);

  return (
    <PageTransition>
      <SEO title="Personal Finance Suite" />
      <div className="space-y-8 pb-12 select-none relative text-left">
        
        {/* Top Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="text-purple-650 dark:text-purple-400" />
              Finance Hub
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Welcome back, <strong className="font-bold text-slate-700 dark:text-slate-300">{settings.userName}</strong>. Reconcile assets, savings targets, and scheduled payments.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2.5 shrink-0 items-center">
            {/* Currency Selector Dropdown */}
            <div className="flex items-center gap-1.5 border border-slate-200 dark:border-slate-750 rounded-xl bg-white dark:bg-slate-900 px-2.5 py-1 select-none">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base Currency</span>
              <select
                value={settings.currencyCode}
                onChange={(e) => {
                  const selectedCode = e.target.value;
                  const opt = CURRENCY_OPTIONS.find(o => o.code === selectedCode);
                  if (opt) {
                    setSettings({
                      ...settings,
                      currencyCode: opt.code,
                      currencySymbol: opt.symbol
                    });
                  }
                }}
                className="text-xs outline-none cursor-pointer bg-transparent text-slate-700 dark:text-slate-300 font-bold py-1.5"
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="dark:bg-slate-900">
                    {opt.code} ({opt.symbol}) - {opt.name}
                  </option>
                ))}
              </select>
            </div>

            <Button variant="secondary" size="sm" onClick={handleLoadSample} icon={RefreshCw}>
              Load Samples
            </Button>
            <Button variant="secondary" size="sm" onClick={handleClearAll} icon={Trash2} className="hover:text-rose-500">
              Clear All Data
            </Button>
          </div>
        </div>

        {/* Available Balance, Inflow, Outflow stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card padding="md" className="space-y-2 glow-primary border border-slate-205 dark:border-slate-800/80">
            <div className="flex justify-between items-center text-slate-455">
              <span className="text-[10px] font-bold uppercase tracking-widest">Available Balance</span>
              <Wallet size={16} />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {formatPrice(stats.balance)}
            </div>
            <span className="text-[9px] text-slate-400 block font-semibold">Net liquid assets ledger</span>
          </Card>

          <Card padding="md" className="space-y-2 border border-slate-200/40 dark:border-slate-800/40">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-widest">Total Inflow</span>
              <TrendingUp size={16} className="text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Plus size={16} />
              {formatPrice(stats.income)}
            </div>
            <span className="text-[9px] text-slate-400 block font-semibold">Total earned deposits</span>
          </Card>

          <Card padding="md" className="space-y-2 border border-slate-200/40 dark:border-slate-800/40">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-widest">Total Outflow</span>
              <TrendingDown size={16} className="text-rose-500" />
            </div>
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <Minus size={16} />
              {formatPrice(stats.expense)}
            </div>
            <span className="text-[9px] text-slate-400 block font-semibold">Accumulated expenditure</span>
          </Card>
        </section>

        {/* Dynamic Tab Navigation Shell */}
        <div className="flex border-b border-slate-200/50 dark:border-slate-800/50 pb-2 gap-2 overflow-x-auto scrollbar-none">
          {[
            { id: 'overview', name: 'Overview', icon: Activity },
            { id: 'transactions', name: 'Ledger Transactions', icon: FileText },
            { id: 'budgets', name: 'Budgets & Goals', icon: BarChart3 },
            { id: 'bills', name: 'Scheduled Bills', icon: Calendar },
            { id: 'settings', name: 'Config Settings', icon: Settings }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-xs font-bold rounded-xl border flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-850'
                }`}
              >
                <Icon size={13} />
                {tab.name}
                {tab.id === 'bills' && pendingBillsCount > 0 && (
                  <span className="bg-amber-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">
                    {pendingBillsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="pt-2">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Recent Activity & Target */}
              <div className="lg:col-span-7 space-y-6">
                {/* Income target progress card */}
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Monthly Target Progress</span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {incomeProgress}% of {formatPrice(settings.monthlyIncomeTarget)} Target Achieved
                      </h4>
                    </div>
                    <Target size={16} className="text-purple-650" />
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full transition-all duration-500" 
                      style={{ width: `${incomeProgress}%` }} 
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                    <span>Deposits Inflow: {formatPrice(stats.income)}</span>
                    <span>Remaining: {formatPrice(Math.max(settings.monthlyIncomeTarget - stats.income, 0))}</span>
                  </div>
                </Card>

                {/* Recent Activity List */}
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Activity size={14} className="text-purple-650" />
                      Recent Activity Entries
                    </h3>
                    <button 
                      onClick={() => setActiveTab('transactions')}
                      className="text-[10px] font-bold text-purple-650 hover:underline cursor-pointer"
                    >
                      View All Ledger
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-850 space-y-3">
                    {transactions.slice(0, 5).map(t => {
                      const isIncome = t.type === 'income';
                      return (
                        <div key={t.id} className="flex justify-between items-center pt-3 first:pt-0">
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-900 dark:text-white block">{t.title}</span>
                            <div className="flex items-center gap-2 text-[9px] font-semibold text-slate-455">
                              <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.category}</span>
                              <span>{t.date}</span>
                            </div>
                          </div>
                          <span className={`text-xs font-black ${isIncome ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {isIncome ? '+' : '-'}{formatPrice(t.amount)}
                          </span>
                        </div>
                      );
                    })}
                    {transactions.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-4">No recent activity. Log transactions to get started.</p>
                    )}
                  </div>
                </Card>
              </div>

              {/* Right Column: Budgets & Goals Telemetry */}
              <div className="lg:col-span-5 space-y-6">
                {/* Budget visual warnings */}
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BarChart3 size={14} className="text-purple-650" />
                    Expense Budgets Check
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(budgets).slice(0, 3).map(([cat, limit]) => {
                      const actual = categorySpends[cat] || 0;
                      const percent = Math.min(Math.round((actual / limit) * 100), 100);
                      const isOver = actual > limit;
                      return (
                        <div key={cat} className="space-y-1.5">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className="text-slate-700 dark:text-slate-300">{cat}</span>
                            <span className={isOver ? 'text-rose-500 font-bold' : 'text-slate-400'}>{percent}%</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${isOver ? 'bg-rose-500 animate-pulse' : 'bg-purple-650'}`} 
                              style={{ width: `${percent}%` }} 
                            />
                          </div>
                        </div>
                      );
                    })}
                    {Object.keys(budgets).length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-2">No budgets configured yet.</p>
                    )}
                  </div>
                </Card>

                {/* Savings goal card alerts */}
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles size={14} className="text-purple-650" />
                    Savings Targets
                  </h3>
                  <div className="space-y-3">
                    {goals.slice(0, 2).map(g => {
                      const pct = Math.min(Math.round((g.currentAmount / g.targetAmount) * 100), 100);
                      return (
                        <div key={g.id} className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className="text-slate-700 dark:text-slate-350">{g.name}</span>
                            <span className="text-slate-500">{formatPrice(g.currentAmount)} / {formatPrice(g.targetAmount)}</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                    {goals.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-2">No savings goals created.</p>
                    )}
                  </div>
                </Card>

                {/* Pending bills notification panel */}
                {pendingBillsCount > 0 && (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex gap-3 text-left">
                    <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-800 dark:text-amber-400">Scheduled Payment Reminders</span>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
                        You have {pendingBillsCount} pending scheduled bill payments this week. Keep your assets reconciled.
                      </p>
                      <button 
                        onClick={() => setActiveTab('bills')}
                        className="text-[10px] font-bold text-amber-600 hover:underline cursor-pointer block mt-1"
                      >
                        Review Scheduled Bills
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: LEDGER TRANSACTIONS */}
          {activeTab === 'transactions' && (
            <div className="space-y-6">
              {/* Filter controls */}
              <div className="flex flex-col lg:flex-row gap-4 items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-6">
                <div className="flex items-center justify-between w-full lg:w-auto">
                  <h3 className="text-sm font-bold text-slate-905 dark:text-slate-50 flex items-center gap-1.5">
                    <FileText size={14} className="text-purple-650" />
                    Ledger List ({filteredTransactions.length})
                  </h3>
                  <Button 
                    variant="primary" 
                    size="sm" 
                    icon={Plus} 
                    onClick={() => setIsAddTxModalOpen(true)}
                    className="lg:hidden"
                  >
                    Add Transaction
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                  {/* Search input */}
                  <div className="relative w-full sm:max-w-xs">
                    <Search size={14} className="absolute left-3.5 top-3.5 text-slate-455 dark:text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search descriptions, tags..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 outline-none focus:border-indigo-505 dark:focus:border-indigo-400 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium"
                    />
                  </div>

                  {/* Filter Type */}
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-350 font-bold"
                  >
                    <option value="all">All Types</option>
                    <option value="income">Inflow Only</option>
                    <option value="expense">Outflow Only</option>
                  </select>

                  {/* Filter Category */}
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-330 font-bold"
                  >
                    <option value="all">All Categories</option>
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  {/* Sort parameter */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold"
                  >
                    <option value="date-desc">Date: Latest</option>
                    <option value="date-asc">Date: Oldest</option>
                    <option value="amount-desc">Value: High to Low</option>
                    <option value="amount-asc">Value: Low to High</option>
                  </select>

                  <Button 
                    variant="primary" 
                    size="sm" 
                    icon={Plus} 
                    onClick={() => setIsAddTxModalOpen(true)}
                    className="hidden lg:flex"
                  >
                    Add Transaction
                  </Button>
                </div>
              </div>

              {/* Transactions Ledger Table */}
              {filteredTransactions.length > 0 ? (
                <div className="overflow-x-auto rounded-3xl border border-slate-200/50 dark:border-slate-800/60 bg-white dark:bg-[#080d1a]/20 shadow-sm select-none">
                  <table className="w-full border-collapse text-left text-xs font-semibold">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/20 text-slate-400 uppercase tracking-widest text-[9px]">
                        <th className="py-4 px-6">Transaction Detail</th>
                        <th className="py-4 px-4">Category</th>
                        <th className="py-4 px-4">Date</th>
                        <th className="py-4 px-4">Payment Method</th>
                        <th className="py-4 px-4 text-right">Amount</th>
                        <th className="py-4 px-6 text-center">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                      {filteredTransactions.map((tx) => {
                        const isIncome = tx.type === 'income';
                        return (
                          <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                            <td className="py-4.5 px-6 font-bold text-slate-900 dark:text-slate-100 max-w-[200px] truncate">
                              {tx.title}
                            </td>
                            <td className="py-4.5 px-4">
                              <span className="text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded uppercase tracking-wider">
                                {tx.category}
                              </span>
                            </td>
                            <td className="py-4.5 px-4 text-slate-500">
                              <span className="flex items-center gap-1">
                                <Calendar size={12} className="shrink-0" />
                                {tx.date}
                              </span>
                            </td>
                            <td className="py-4.5 px-4 text-slate-550 dark:text-slate-400">
                              <span className="flex items-center gap-1">
                                <CreditCard size={12} className="shrink-0 text-slate-400" />
                                {tx.paymentMethod}
                              </span>
                            </td>
                            <td className={`py-4.5 px-4 text-right font-black ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                              {isIncome ? '+' : '-'}{formatPrice(tx.amount)}
                            </td>
                            <td className="py-4.5 px-6 text-center flex items-center justify-center gap-2">
                              <button
                                onClick={() => setEditingTx(tx)}
                                title="Edit Transaction"
                                className="p-1 text-slate-400 hover:text-indigo-500 transition-colors cursor-pointer rounded"
                              >
                                <Edit3 size={13} />
                              </button>
                              <button
                                onClick={() => handleDuplicateTransaction(tx.id)}
                                title="Duplicate Transaction"
                                className="p-1 text-slate-400 hover:text-emerald-500 transition-colors cursor-pointer rounded"
                              >
                                <Copy size={13} />
                              </button>
                              <button
                                onClick={() => handleDeleteTransaction(tx.id)}
                                title="Delete Transaction"
                                className="p-1 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer rounded"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState 
                  title="Ledger Empty" 
                  desc="No transaction records match the specified filters. Re-adjust search tokens or clear search values."
                />
              )}
            </div>
          )}

          {/* TAB 3: BUDGETS & GOALS */}
          {activeTab === 'budgets' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Budgets configuration & telemetry */}
              <div className="lg:col-span-7 space-y-6">
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-905 dark:text-slate-50 flex items-center gap-1.5">
                      <BarChart3 size={14} className="text-purple-650" />
                      Set Category Budget Limit
                    </h3>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Assign expenditure ceilings to control outflow balances.
                    </p>
                  </div>

                  <form onSubmit={handleSetBudget} className="grid grid-cols-1 sm:grid-cols-12 gap-3 select-none">
                    <div className="sm:col-span-6 space-y-1 text-left">
                      <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Expense Category</label>
                      <select
                        value={budgetCategory}
                        onChange={(e) => setBudgetCategory(e.target.value)}
                        className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                      >
                        {categories.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-4 space-y-1 text-left">
                      <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Limit Amount ({settings.currencySymbol})</label>
                      <input
                        type="number"
                        required
                        value={budgetLimit}
                        onChange={(e) => setBudgetLimit(e.target.value)}
                        placeholder="500"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505 font-bold"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-end">
                      <Button variant="primary" type="submit" icon={Plus} className="w-full py-2.5 justify-center">
                        Save
                      </Button>
                    </div>
                  </form>
                </Card>

                {/* Progress limits */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Monthly Expenditures Progress</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.entries(budgets).map(([cat, limit]) => {
                      const actual = categorySpends[cat] || 0;
                      const percent = Math.min(Math.round((actual / limit) * 100), 100);
                      const isOver = actual > limit;
                      return (
                        <Card key={cat} padding="sm" className="space-y-3 border border-slate-200/50 dark:border-slate-850 relative">
                          <div className="flex justify-between items-start">
                            <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 block">{cat}</span>
                            <button 
                              onClick={() => handleDeleteBudget(cat)}
                              className="text-slate-400 hover:text-rose-500 transition-colors p-0.5 cursor-pointer"
                              title="Remove budget cap"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-rose-500' : 'bg-purple-650'}`} 
                              style={{ width: `${percent}%` }} 
                            />
                          </div>
                          <div className="flex justify-between text-[9px] font-bold text-slate-500">
                            <span className={isOver ? 'text-rose-500' : ''}>Spent: {formatPrice(actual)}</span>
                            <span>Cap: {formatPrice(limit)}</span>
                          </div>
                        </Card>
                      );
                    })}
                    {Object.keys(budgets).length === 0 && (
                      <div className="sm:col-span-2 py-6 text-center text-slate-400 text-xs font-semibold">No category budgets defined.</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Savings goals panel */}
              <div className="lg:col-span-5 space-y-6">
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-905 dark:text-slate-50 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-purple-650" />
                      Create Savings Target
                    </h3>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Build dedicated funds to complete major financial purchases.
                    </p>
                  </div>

                  <form onSubmit={handleAddGoal} className="space-y-3 select-none">
                    <div className="space-y-1 text-left">
                      <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Goal Name</label>
                      <input
                        type="text"
                        required
                        value={goalName}
                        onChange={(e) => setGoalName(e.target.value)}
                        placeholder="e.g. Tesla Model Y Fund"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1 text-left">
                        <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Target Amount ({settings.currencySymbol})</label>
                        <input
                          type="number"
                          required
                          value={goalTarget}
                          onChange={(e) => setGoalTarget(e.target.value)}
                          placeholder="25000"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505 font-bold"
                        />
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Deadline Date</label>
                        <input
                          type="date"
                          required
                          value={goalDeadline}
                          onChange={(e) => setGoalDeadline(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                        />
                      </div>
                    </div>

                    <div className="pt-1 flex justify-end">
                      <Button variant="primary" type="submit" icon={Plus} className="w-full justify-center">
                        Add Savings Target
                      </Button>
                    </div>
                  </form>
                </Card>

                {/* Savings goal items */}
                <div className="space-y-4 text-left">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Your Saving Targets</h4>
                  <div className="space-y-4">
                    {goals.map((g) => {
                      const pct = Math.min(Math.round((g.currentAmount / g.targetAmount) * 100), 100);
                      const isComplete = g.currentAmount >= g.targetAmount;
                      return (
                        <Card key={g.id} padding="sm" className="space-y-3 border border-slate-200/50 dark:border-slate-850">
                          <div className="flex justify-between items-start">
                            <div className="space-y-0.5">
                              <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 block">{g.name}</span>
                              <span className="text-[9px] text-slate-455 block">Target: {g.deadline}</span>
                            </div>
                            <button 
                              onClick={() => handleDeleteGoal(g.id)}
                              className="text-slate-400 hover:text-rose-500 transition-colors p-0.5 cursor-pointer"
                              title="Delete goal"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-indigo-500'}`} 
                              style={{ width: `${pct}%` }} 
                            />
                          </div>

                          <div className="flex items-center justify-between text-[10px] font-bold">
                            <span className="text-slate-455">Saved: {formatPrice(g.currentAmount)} ({pct}%)</span>
                            <div className="flex gap-2">
                              {!isComplete && (
                                <button
                                  type="button"
                                  onClick={() => { setSelectedGoalId(g.id); setIsContributionModalOpen(true); }}
                                  className="text-[9px] font-black text-indigo-650 dark:text-indigo-400 hover:underline cursor-pointer uppercase tracking-wider"
                                >
                                  Contribute
                                </button>
                              )}
                              {isComplete && (
                                <span className="text-[9px] font-bold text-emerald-500 flex items-center gap-0.5">
                                  <Check size={10} /> Completed
                                </span>
                              )}
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                    {goals.length === 0 && (
                      <div className="py-4 text-center text-slate-400 text-xs font-semibold">No savings goals created.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SCHEDULED BILLS */}
          {activeTab === 'bills' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Schedule New Bill */}
              <div className="lg:col-span-5 space-y-6">
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-905 dark:text-slate-50 flex items-center gap-1.5">
                      <Calendar size={14} className="text-purple-650" />
                      Schedule Recurring Bill
                    </h3>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Set reminders for utility invoices, rent payments, and services.
                    </p>
                  </div>

                  <form onSubmit={handleAddBill} className="space-y-3 select-none text-left">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Bill Title</label>
                      <input
                        type="text"
                        required
                        value={billTitle}
                        onChange={(e) => setBillTitle(e.target.value)}
                        placeholder="e.g. AWS Cloud Hosting"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Amount Due ({settings.currencySymbol})</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={billAmount}
                          onChange={(e) => setBillAmount(e.target.value)}
                          placeholder="89.99"
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505 font-bold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Due Date</label>
                        <input
                          type="date"
                          required
                          value={billDueDate}
                          onChange={(e) => setBillDueDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Category</label>
                      <select
                        value={billCategory}
                        onChange={(e) => setBillCategory(e.target.value)}
                        className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                      >
                        {categories.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <Button variant="primary" type="submit" icon={Plus} className="w-full justify-center">
                        Add Bill Reminder
                      </Button>
                    </div>
                  </form>
                </Card>
              </div>

              {/* Right Column: Pending Reminders List */}
              <div className="lg:col-span-7 space-y-4 text-left">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Scheduled Bill Invoices</h4>
                <div className="space-y-3">
                  {bills.map((b) => {
                    const isPaid = b.status === 'paid';
                    return (
                      <Card key={b.id} padding="sm" className="border border-slate-200/50 dark:border-slate-850 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2.5 rounded-xl ${isPaid ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'} shrink-0`}>
                            <Calendar size={16} />
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{b.title}</span>
                            <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400">
                              <span className="uppercase tracking-wider">{b.category}</span>
                              <span>Due: {b.dueDate}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {formatPrice(b.amount)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {!isPaid && (
                              <button
                                onClick={() => handlePayBill(b.id)}
                                className="px-2.5 py-1 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[9px] font-black uppercase rounded-lg hover:scale-105 transition-transform cursor-pointer"
                              >
                                Pay Now
                              </button>
                            )}
                            {isPaid && (
                              <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/5 dark:bg-emerald-450/5 px-2 py-1 rounded border border-emerald-500/10">
                                Paid
                              </span>
                            )}
                            <button
                              onClick={() => handleDeleteBill(b.id)}
                              className="text-slate-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
                              title="Delete reminder"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                  {bills.length === 0 && (
                    <div className="py-8 text-center text-slate-400 text-xs font-semibold">No scheduled recurring bills scheduled.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: CONFIG SETTINGS */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Profile Config */}
              <div className="lg:col-span-6 space-y-6">
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Settings size={14} className="text-purple-650" />
                    Ledger Preferences
                  </h3>
                  
                  <form onSubmit={handleSaveSettings} className="space-y-3.5 select-none text-left">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Profile Username</label>
                      <input
                        type="text"
                        required
                        value={userNameInput}
                        onChange={(e) => setUserNameInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Monthly Inflow Target ({settings.currencySymbol})</label>
                        <input
                          type="number"
                          required
                          value={monthlyTargetInput}
                          onChange={(e) => setMonthlyTargetInput(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505 font-bold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Base Currency</label>
                        <select
                          value={settings.currencyCode}
                          onChange={(e) => {
                            const opt = CURRENCY_OPTIONS.find(o => o.code === e.target.value);
                            if (opt) {
                              setSettings({
                                ...settings,
                                currencyCode: opt.code,
                                currencySymbol: opt.symbol
                              });
                            }
                          }}
                          className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-105 font-bold"
                        >
                          {CURRENCY_OPTIONS.map((opt) => (
                            <option key={opt.code} value={opt.code} className="dark:bg-slate-900">
                              {opt.code} ({opt.symbol}) - {opt.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <Button variant="primary" type="submit" icon={Check} className="w-full justify-center">
                        Save Preferences
                      </Button>
                    </div>
                  </form>
                </Card>
              </div>

              {/* Lists Config (Custom categories/methods adding) */}
              <div className="lg:col-span-6 space-y-6">
                <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Layers size={14} className="text-purple-650" />
                    Configure Custom Parameters
                  </h3>

                  <div className="space-y-4 text-left">
                    {/* Add Custom Category */}
                    <form onSubmit={handleAddCategory} className="space-y-1 select-none">
                      <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Add Category</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newCategoryInput}
                          onChange={(e) => setNewCategoryInput(e.target.value)}
                          placeholder="e.g. Healthcare"
                          className="flex-grow px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                        />
                        <Button variant="secondary" size="sm" type="submit" icon={Plus}>
                          Add
                        </Button>
                      </div>
                    </form>

                    {/* Add Payment Method */}
                    <form onSubmit={handleAddPaymentMethod} className="space-y-1 select-none">
                      <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Add Payment Method</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newMethodInput}
                          onChange={(e) => setNewMethodInput(e.target.value)}
                          placeholder="e.g. Cryptocurrency"
                          className="flex-grow px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                        />
                        <Button variant="secondary" size="sm" type="submit" icon={Plus}>
                          Add
                        </Button>
                      </div>
                    </form>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>

        {/* MODAL 1: ADD TRANSACTION */}
        <Modal
          isOpen={isAddTxModalOpen}
          onClose={() => setIsAddTxModalOpen(false)}
          title="Log Transaction Entry"
          size="md"
        >
          <form onSubmit={handleAddTransaction} className="space-y-4 text-left select-none">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-455 uppercase block">Title Description</label>
              <input
                type="text"
                required
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                placeholder="e.g. Electric utility invoice"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-555 focus:border-indigo-500 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase block">Amount Value ({settings.currencySymbol})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="100.00"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-555 focus:border-indigo-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase block">Ledger Type</label>
                <select
                  value={txType}
                  onChange={(e) => setTxType(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                >
                  <option value="expense">Expense Outflow</option>
                  <option value="income">Income Inflow</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase block">Category</label>
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase block">Transaction Date</label>
                <input
                  type="date"
                  required
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-555 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase block">Payment Method</label>
                <select
                  value={txMethod}
                  onChange={(e) => setTxMethod(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                >
                  {paymentMethods.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button variant="secondary" size="md" onClick={() => setIsAddTxModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="md" type="submit" icon={Plus}>
                Log Transaction
              </Button>
            </div>
          </form>
        </Modal>

        {/* MODAL 2: EDIT TRANSACTION */}
        <Modal
          isOpen={!!editingTx}
          onClose={() => setEditingTx(null)}
          title="Edit Transaction Entry"
          size="md"
        >
          {editingTx && (
            <form onSubmit={handleEditTransactionSubmit} className="space-y-4 text-left select-none">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase block">Title Description</label>
                <input
                  type="text"
                  required
                  value={editingTx.title}
                  onChange={(e) => setEditingTx({ ...editingTx, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-555 focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase block">Amount Value ({settings.currencySymbol})</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingTx.amount}
                    onChange={(e) => setEditingTx({ ...editingTx, amount: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-555 focus:border-indigo-500 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase block">Ledger Type</label>
                  <select
                    value={editingTx.type}
                    onChange={(e) => setEditingTx({ ...editingTx, type: e.target.value })}
                    className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    <option value="expense">Expense Outflow</option>
                    <option value="income">Income Inflow</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase block">Category</label>
                  <select
                    value={editingTx.category}
                    onChange={(e) => setEditingTx({ ...editingTx, category: e.target.value })}
                    className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase block">Transaction Date</label>
                  <input
                    type="date"
                    required
                    value={editingTx.date}
                    onChange={(e) => setEditingTx({ ...editingTx, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-555 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase block">Payment Method</label>
                  <select
                    value={editingTx.paymentMethod}
                    onChange={(e) => setEditingTx({ ...editingTx, paymentMethod: e.target.value })}
                    className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    {paymentMethods.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button variant="secondary" size="md" onClick={() => setEditingTx(null)}>
                  Cancel
                </Button>
                <Button variant="primary" size="md" type="submit" icon={Check}>
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </Modal>

        {/* MODAL 3: CONTRIBUTE TO SAVINGS GOAL */}
        <Modal
          isOpen={isContributionModalOpen}
          onClose={() => { setIsContributionModalOpen(false); setSelectedGoalId(null); }}
          title="Contribute to Savings Goal"
          size="sm"
        >
          <form onSubmit={handleContributeGoalSubmit} className="space-y-4 text-left select-none">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-455 uppercase block">Contribution Value ({settings.currencySymbol})</label>
              <input
                type="number"
                step="0.01"
                required
                value={contributionAmount}
                onChange={(e) => setContributionAmount(e.target.value)}
                placeholder="250.00"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505 font-bold animate-pulse"
              />
              <span className="text-[9px] text-slate-455 block">This amount will automatically be subtracted from your available balance as an Investment transaction.</span>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => { setIsContributionModalOpen(false); setSelectedGoalId(null); }}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" icon={Plus}>
                Transfer Funds
              </Button>
            </div>
          </form>
        </Modal>

      </div>
    </PageTransition>
  );
}
