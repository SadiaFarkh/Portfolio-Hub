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
  Layers
} from 'lucide-react';

import SEO from '../components/SEO';
import PageTransition from '../components/PageTransition';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';

// Standard categories for budgeting
const DEFAULT_CATEGORIES = [
  { name: 'Salary', type: 'income', color: 'emerald' },
  { name: 'Freelance', type: 'income', color: 'indigo' },
  { name: 'Investments', type: 'income', color: 'sky' },
  { name: 'Rent/Housing', type: 'expense', color: 'rose' },
  { name: 'Groceries', type: 'expense', color: 'amber' },
  { name: 'Dining Out', type: 'expense', color: 'purple' },
  { name: 'Transport', type: 'expense', color: 'orange' },
  { name: 'Utilities', type: 'expense', color: 'blue' },
  { name: 'Entertainment', type: 'expense', color: 'pink' },
  { name: 'Shopping', type: 'expense', color: 'violet' }
];

const DEFAULT_PAYMENT_METHODS = ['Bank Transfer', 'Credit Card', 'Debit Card', 'Cash', 'Apple Pay'];

const INITIAL_TRANSACTIONS = [
  { id: 'tx-1', title: 'Monthly Salary', amount: 4800, type: 'income', category: 'Salary', date: '2026-06-01', paymentMethod: 'Bank Transfer' },
  { id: 'tx-2', title: 'House rent payment', amount: 1500, type: 'expense', category: 'Rent/Housing', date: '2026-06-02', paymentMethod: 'Bank Transfer' },
  { id: 'tx-3', title: 'Whole Foods Groceries', amount: 280, type: 'expense', category: 'Groceries', date: '2026-06-05', paymentMethod: 'Credit Card' },
  { id: 'tx-4', title: 'Bespoke UI Design client', amount: 1200, type: 'income', category: 'Freelance', date: '2026-06-10', paymentMethod: 'Bank Transfer' },
  { id: 'tx-5', title: 'Auberge Dining Out', amount: 145, type: 'expense', category: 'Dining Out', date: '2026-06-12', paymentMethod: 'Apple Pay' },
  { id: 'tx-6', title: 'Electric utility bill', amount: 95, type: 'expense', category: 'Utilities', date: '2026-06-15', paymentMethod: 'Debit Card' }
];

const INITIAL_BUDGETS = {
  'Rent/Housing': 1600,
  'Groceries': 500,
  'Dining Out': 300,
  'Shopping': 400
};

export default function FinancePage() {
  // Ledger Databases (LocalStorage backed)
  const [transactions, setTransactions] = useState(() => {
    return JSON.parse(localStorage.getItem('ph_finance_txs')) || INITIAL_TRANSACTIONS;
  });
  
  const [budgets, setBudgets] = useState(() => {
    return JSON.parse(localStorage.getItem('ph_finance_budgets')) || INITIAL_BUDGETS;
  });

  // Form States (Transaction logger)
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState('expense');
  const [txCategory, setTxCategory] = useState('Groceries');
  const [txDate, setTxDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [txMethod, setTxMethod] = useState('Credit Card');

  // Form States (Budget setter)
  const [budgetCategory, setBudgetCategory] = useState('Rent/Housing');
  const [budgetLimit, setBudgetLimit] = useState('');

  // Table Search and Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('ph_finance_txs', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('ph_finance_budgets', JSON.stringify(budgets));
  }, [budgets]);

  // Sync category selector when type changes in logger
  useEffect(() => {
    const cats = DEFAULT_CATEGORIES.filter(c => c.type === txType);
    if (cats.length > 0) {
      setTxCategory(cats[0].name);
    }
  }, [txType]);

  // Aggregate stats calculations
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

  // Budget allocations and actual spends mapping
  const categorySpends = useMemo(() => {
    const spends = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        spends[t.category] = (spends[t.category] || 0) + t.amount;
      }
    });
    return spends;
  }, [transactions]);

  // Form submission: log transaction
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
  };

  // Form submission: set budget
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

  // Delete transaction
  const handleDeleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  // Reset database controls
  const handleClearAll = () => {
    if (confirm('Clear all transaction history and reset budget configuration?')) {
      setTransactions([]);
      setBudgets({});
    }
  };

  const handleLoadSample = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
  };

  // Dynamic search, filter, and sort logic
  const filteredTransactions = useMemo(() => {
    let list = [...transactions];

    // Search query lookup
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.paymentMethod.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (selectedType !== 'all') {
      list = list.filter(t => t.type === selectedType);
    }

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter(t => t.category === selectedCategory);
    }

    // Sorting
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

  return (
    <PageTransition>
      <SEO title="Personal Finance Ledger" />
      <div className="space-y-8 pb-12 select-none relative text-left">
        
        {/* Core title header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="text-purple-650 dark:text-purple-405" />
              Finance Ledger & Budgets
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track income deposits, log expenses, and map category budget allocations.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="secondary" size="sm" onClick={handleLoadSample}>
              Load Samples
            </Button>
            <Button variant="danger" size="sm" onClick={handleClearAll}>
              Clear Database
            </Button>
          </div>
        </div>

        {/* Aggregate Stats Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Balance card */}
          <Card padding="md" className="space-y-2 glow-primary border border-slate-205 dark:border-slate-800/80">
            <div className="flex justify-between items-center text-slate-455">
              <span className="text-[10px] font-bold uppercase tracking-widest">Available Balance</span>
              <Wallet size={16} />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              ${stats.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[9px] text-slate-400 block font-semibold">Net funds sum</span>
          </Card>

          {/* Income card */}
          <Card padding="md" className="space-y-2 border border-slate-200/40 dark:border-slate-800/40">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-widest">Total Inflow</span>
              <TrendingUp size={16} className="text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Plus size={16} />
              ${stats.income.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[9px] text-slate-400 block font-semibold">Earned deposits</span>
          </Card>

          {/* Expense card */}
          <Card padding="md" className="space-y-2 border border-slate-200/40 dark:border-slate-800/40">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-widest">Total Outflow</span>
              <TrendingDown size={16} className="text-rose-500" />
            </div>
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <Minus size={16} />
              ${stats.expense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[9px] text-slate-400 block font-semibold">Logged spends</span>
          </Card>
        </section>

        {/* Input Forms and Budgets row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form: Add Transaction - span 7 cols */}
          <div className="lg:col-span-7">
            <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-905 dark:text-slate-50 flex items-center gap-1.5">
                  <Plus size={14} className="text-purple-650" />
                  Log Transaction
                </h3>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Record new inflows and outflows to reconcile your ledger.
                </p>
              </div>

              <form onSubmit={handleAddTransaction} className="grid grid-cols-1 sm:grid-cols-12 gap-3 select-none">
                {/* Title */}
                <div className="sm:col-span-6 space-y-1">
                  <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Title</label>
                  <input
                    type="text"
                    required
                    value={txTitle}
                    onChange={(e) => setTxTitle(e.target.value)}
                    placeholder="e.g. Safeway Groceries"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                  />
                </div>

                {/* Amount */}
                <div className="sm:col-span-3 space-y-1">
                  <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="250.00"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                  />
                </div>

                {/* Type */}
                <div className="sm:col-span-3 space-y-1">
                  <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Type</label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                {/* Category */}
                <div className="sm:col-span-4 space-y-1">
                  <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Category</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    {DEFAULT_CATEGORIES.filter(c => c.type === txType).map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div className="sm:col-span-4 space-y-1">
                  <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Date</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                  />
                </div>

                {/* Payment Method */}
                <div className="sm:col-span-4 space-y-1">
                  <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Method</label>
                  <select
                    value={txMethod}
                    onChange={(e) => setTxMethod(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    {DEFAULT_PAYMENT_METHODS.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-12 pt-2 flex justify-end">
                  <Button variant="primary" type="submit" icon={Plus}>
                    Add Transaction
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          {/* Form: Set Budget - span 5 cols */}
          <div className="lg:col-span-5">
            <Card padding="md" className="space-y-4 border border-slate-200/40 dark:border-slate-800/40 h-full flex flex-col justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-905 dark:text-slate-50 flex items-center gap-1.5">
                  <BarChart3 size={14} className="text-purple-650" />
                  Define Category Budget
                </h3>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Establish maximum monthly limit targets for specific expenditure categories.
                </p>
              </div>

              <form onSubmit={handleSetBudget} className="space-y-3 select-none">
                <div className="grid grid-cols-2 gap-3">
                  {/* Category */}
                  <div className="space-y-1 text-left">
                    <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Category</label>
                    <select
                      value={budgetCategory}
                      onChange={(e) => setBudgetCategory(e.target.value)}
                      className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                    >
                      {DEFAULT_CATEGORIES.filter(c => c.type === 'expense').map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Limit input */}
                  <div className="space-y-1 text-left">
                    <label className="text-[9px] font-bold text-slate-455 uppercase tracking-widest block">Monthly Limit ($)</label>
                    <input
                      type="number"
                      required
                      value={budgetLimit}
                      onChange={(e) => setBudgetLimit(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-505"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button variant="secondary" type="submit" icon={Plus} className="w-full py-2.5">
                    Save Budget Limit
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </section>

        {/* Budget Progress Bars & Expense Distributions */}
        {Object.keys(budgets).length > 0 && (
          <section className="space-y-4 max-w-7xl mx-auto border-t border-slate-100 dark:border-slate-805 pt-8">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
              <Layers size={14} className="text-purple-650" />
              Monthly Budget Progress Telemetry
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(budgets).map(([cat, limit]) => {
                const actual = categorySpends[cat] || 0;
                const percent = Math.min(Math.round((actual / limit) * 100), 100);
                const isOver = actual > limit;
                
                return (
                  <Card key={cat} padding="sm" className="space-y-2 border border-slate-200/50 dark:border-slate-850">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{cat}</span>
                      <span className={`text-[10px] font-bold ${isOver ? 'text-rose-500' : 'text-slate-400'}`}>
                        {percent}%
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${isOver ? 'bg-rose-500' : 'bg-purple-650'}`} 
                        style={{ width: `${percent}%` }} 
                      />
                    </div>

                    <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                      <span>Spent: ${actual}</span>
                      <span>Cap: ${limit}</span>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Table Ledger Controls */}
        <section className="space-y-6 max-w-7xl mx-auto border-t border-slate-100 dark:border-slate-805 pt-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50 flex items-center gap-1.5 w-full lg:w-auto">
              <Wallet size={14} className="text-purple-650" />
              Ledger Transactions ({filteredTransactions.length})
            </h3>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              {/* Search */}
              <div className="relative w-full sm:max-w-xs">
                <Search size={14} className="absolute left-3.5 top-3.5 text-slate-455 dark:text-slate-500" />
                <input
                  type="text"
                  placeholder="Search ledger details..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-750 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              {/* Filter Type */}
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="p-2.5 text-xs border border-slate-202 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-350 font-bold"
              >
                <option value="all">All Types</option>
                <option value="income">Inflows Only</option>
                <option value="expense">Outflows Only</option>
              </select>

              {/* Filter Category */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="p-2.5 text-xs border border-slate-202 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-350 font-bold"
              >
                <option value="all">All Categories</option>
                {DEFAULT_CATEGORIES.map(c => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>

              {/* Sort field */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2.5 text-xs border border-slate-202 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-350 font-bold"
              >
                <option value="date-desc">Date: Latest</option>
                <option value="date-asc">Date: Oldest</option>
                <option value="amount-desc">Amount: Highest</option>
                <option value="amount-asc">Amount: Lowest</option>
              </select>
            </div>
          </div>

          {/* Ledger Table */}
          {filteredTransactions.length > 0 ? (
            <div className="overflow-x-auto rounded-3xl border border-slate-200/50 dark:border-slate-800/60 bg-white dark:bg-[#080d1a]/20 shadow-sm select-none">
              <table className="w-full border-collapse text-left text-xs font-semibold">
                <thead>
                  <tr className="border-b border-slate-202 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/20 text-slate-400 uppercase tracking-widest text-[9px]">
                    <th className="py-4 px-6">Transaction</th>
                    <th className="py-4 px-4">Category</th>
                    <th className="py-4 px-4">Date</th>
                    <th className="py-4 px-4">Payment Method</th>
                    <th className="py-4 px-4 text-right">Value</th>
                    <th className="py-4 px-6 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {filteredTransactions.map((tx) => {
                    const isIncome = tx.type === 'income';
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                        {/* Title details */}
                        <td className="py-4.5 px-6 font-bold text-slate-900 dark:text-slate-100">
                          {tx.title}
                        </td>

                        {/* Category */}
                        <td className="py-4.5 px-4">
                          <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 px-2 py-0.5 rounded">
                            {tx.category}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="py-4.5 px-4 text-slate-500 flex items-center gap-1.5 mt-2">
                          <Calendar size={12} />
                          {tx.date}
                        </td>

                        {/* Payment Method */}
                        <td className="py-4.5 px-4 text-slate-550 dark:text-slate-400">
                          {tx.paymentMethod}
                        </td>

                        {/* Value balance */}
                        <td className={`py-4.5 px-4 text-right font-black ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          <span className="inline-flex items-center gap-0.5">
                            {isIncome ? '+' : '-'}
                            ${tx.amount.toFixed(2)}
                          </span>
                        </td>

                        {/* Action delete */}
                        <td className="py-4.5 px-6 text-center">
                          <button
                            onClick={() => handleDeleteTransaction(tx.id)}
                            className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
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
        </section>

      </div>
    </PageTransition>
  );
}
