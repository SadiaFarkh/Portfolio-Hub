import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  Briefcase, 
  User, 
  CheckCircle, 
  Search, 
  Filter, 
  Eye, 
  Copy, 
  Trash2 
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/servicesData';

export default function DashboardView({
  estimates,
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
  onViewEstimate,
  onDuplicateConfig,
  onDeleteEstimate,
  onUpdateStatus
}) {
  // Local Metrics calculations
  const metrics = useMemo(() => {
    const totalLeads = estimates.length;
    if (totalLeads === 0) {
      return { pipelineVal: 0, averageVal: 0, highQualityCount: 0, conversionRate: 0 };
    }

    const pipelineVal = estimates.reduce((sum, e) => sum + e.total, 0);
    const averageVal = Math.round(pipelineVal / totalLeads);
    const highQualityCount = estimates.filter(e => e.leadScore >= 75).length;
    
    const acceptedCount = estimates.filter(e => e.status === 'accepted').length;
    const conversionRate = Math.round((acceptedCount / totalLeads) * 100);

    return {
      pipelineVal,
      averageVal,
      highQualityCount,
      conversionRate
    };
  }, [estimates]);

  // Local filtered & sorted Estimates computation
  const processedEstimates = useMemo(() => {
    let result = [...estimates];

    // Search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(e => 
        e.clientName.toLowerCase().includes(query) ||
        e.email.toLowerCase().includes(query) ||
        e.company.toLowerCase().includes(query) ||
        e.estimateId.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(e => e.status === statusFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter(e => e.serviceCategory === categoryFilter);
    }

    // Sort order
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'price_high') {
      result.sort((a, b) => b.total - a.total);
    } else if (sortBy === 'price_low') {
      result.sort((a, b) => a.total - b.total);
    } else if (sortBy === 'score_high') {
      result.sort((a, b) => b.leadScore - a.leadScore);
    }

    return result;
  }, [estimates, searchQuery, statusFilter, categoryFilter, sortBy]);

  return (
    <div className="space-y-6">
      
      {/* KPI Metrics Dashboard Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total pipeline value */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold block">Pipeline Total Value</span>
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">${metrics.pipelineVal.toLocaleString()}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#6366F1]/10 flex items-center justify-center text-[#6366F1] font-bold">
            <TrendingUp size={20} />
          </div>
        </div>

        {/* Average Deal value */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold block">Average Estimate Size</span>
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">${metrics.averageVal.toLocaleString()}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Briefcase size={20} />
          </div>
        </div>

        {/* Total Leads Count */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold block">Total Generated Leads</span>
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{estimates.length} records</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-600 dark:text-emerald-450">
            <User size={20} />
          </div>
        </div>

        {/* High Score Tier percentage */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold block">Proposal Win Rate</span>
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{metrics.conversionRate}%</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-600 dark:text-emerald-450">
            <CheckCircle size={20} />
          </div>
        </div>
      </div>

      {/* Filter and Search Action Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row items-center gap-4 justify-between">
        {/* Search Box */}
        <div className="relative w-full md:max-w-md">
          <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Query client name, company domain, estimate code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-250 dark:border-slate-700 outline-none focus:border-[#6366F1] dark:focus:border-[#6366F1] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-medium"
          />
        </div>

        {/* Multi-Filters ribbon */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center justify-end">
          {/* Category filter */}
          <div className="flex items-center gap-1.5">
            <Filter size={12} className="text-slate-400 dark:text-slate-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="p-2 text-xs border border-slate-200 dark:border-slate-750 rounded-lg outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-705 dark:text-slate-300 font-medium"
            >
              <option value="all">All Service Sectors</option>
              <option value="web_dev">Web Development</option>
              <option value="ai_chatbot">AI & Chatbots</option>
            </select>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 text-xs border border-slate-200 dark:border-slate-750 rounded-lg outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-705 dark:text-slate-300 font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="pending-review">Pending Review</option>
            <option value="accepted">Accepted / Signed</option>
          </select>

          {/* Sort selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="p-2 text-xs border border-slate-200 dark:border-slate-750 rounded-lg outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-705 dark:text-slate-300 font-medium"
          >
            <option value="newest">Newest Leads First</option>
            <option value="price_high">Price: High to Low</option>
            <option value="price_low">Price: Low to High</option>
            <option value="score_high">Lead Score: High to Low</option>
          </select>
        </div>
      </div>

      {/* Estimates Table & Database Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        {processedEstimates.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-bold bg-slate-100 dark:bg-slate-800 dark:bg-slate-800/30">
                  <th className="py-3.5 px-4">Estimate ID</th>
                  <th className="py-3.5 px-4">Client Detail / Company</th>
                  <th className="py-3.5 px-4">Sectors & Packages</th>
                  <th className="py-3.5 px-4 text-right">Lead Fit Score</th>
                  <th className="py-3.5 px-4 text-right">Total Deal Value</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Database Actions</th>
                </tr>
              </thead>
              <tbody>
                {processedEstimates.map((est) => {
                  const categoryLabel = SERVICE_CATEGORIES[est.serviceCategory]?.label || est.serviceCategory;
                  const packageLabel = SERVICE_CATEGORIES[est.serviceCategory]?.packages.find(p => p.id === est.servicePackage)?.label || est.servicePackage;
                  
                  let scoreBadgeColor = 'bg-rose-100 text-rose-805 dark:bg-rose-950/20 dark:text-rose-400';
                  if (est.leadScore >= 75) scoreBadgeColor = 'bg-emerald-100 text-emerald-805 dark:bg-emerald-950/20 dark:text-emerald-400';
                  else if (est.leadScore >= 45) scoreBadgeColor = 'bg-amber-100 text-amber-805 dark:bg-amber-950/20 dark:text-amber-400';

                  return (
                    <tr key={est.estimateId} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium">
                      {/* ID */}
                      <td className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap font-mono">
                        {est.estimateId}
                      </td>
                      {/* Customer details */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div>
                          <span className="font-bold text-slate-900 dark:text-slate-100 block">{est.clientName}</span>
                          <span className="text-[10px] text-slate-700 dark:text-slate-300 font-bold block">{est.company}</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 block">{est.email}</span>
                        </div>
                      </td>
                      {/* Tech setup */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div>
                          <span className="text-slate-700 dark:text-slate-300 font-bold block">{categoryLabel}</span>
                          <span className="text-[10px] font-bold text-slate-650 dark:text-slate-350 font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                            {packageLabel}
                          </span>
                        </div>
                      </td>
                      {/* Lead score fit badge */}
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold tracking-wide uppercase ${scoreBadgeColor}`}>
                          {est.leadScore}/100
                        </span>
                      </td>
                      {/* Total Cost */}
                      <td className="py-4 px-4 text-right font-black text-slate-805 dark:text-slate-200 whitespace-nowrap">
                        ${est.total.toLocaleString()}
                      </td>
                      {/* Status */}
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        <select
                          value={est.status}
                          onChange={(e) => onUpdateStatus(est.estimateId, e.target.value)}
                          className={`text-[10px] font-bold uppercase py-1 px-2 border rounded-md cursor-pointer outline-none bg-white dark:bg-slate-900 ${
                            est.status === 'accepted' 
                              ? 'bg-emerald-150 text-emerald-800 border-emerald-200 dark:text-emerald-400 dark:border-emerald-900/30' 
                              : 'bg-slate-100 text-slate-800 border-slate-200 dark:text-slate-300 dark:border-slate-700'
                          }`}
                        >
                          <option value="pending-review">Review</option>
                          <option value="accepted">Accepted</option>
                        </select>
                      </td>
                      {/* Action icons */}
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => onViewEstimate(est)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 font-semibold transition-all cursor-pointer"
                            title="View Generated Proposal Details"
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            onClick={() => onDuplicateConfig(est)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 font-semibold transition-all cursor-pointer"
                            title="Clone/Re-estimate Proposal specs"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            onClick={() => onDeleteEstimate(est.estimateId)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 transition-all cursor-pointer"
                            title="Delete record permanently"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-800 dark:text-slate-200 font-bold">
              <Search size={22} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">No Estimate Records Match</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
                Adjust your query terms, clear the active filters, or navigate to the Proposal Generator to build a new estimate profile.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
