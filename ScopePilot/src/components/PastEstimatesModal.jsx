import React, { useMemo } from 'react';
import { X, Search, Eye, Copy, Download, Trash2 } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/servicesData';

export default function PastEstimatesModal({
  isOpen,
  onClose,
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
  onDownloadPDF,
  onDeleteEstimate
}) {
  // Filtered & Sorted Estimates specifically for the Modal list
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

  if (!isOpen) return null;


  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 print:hidden animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden relative">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-150 dark:border-slate-850/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Past Estimates Registry</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">Search, view detailed layouts, duplicate settings, or delete estimates.</p>
          </div>
          
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            title="Close Panel"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Search and Filter Ribbons */}
        <div className="bg-slate-50 dark:bg-slate-950/40 p-4 border-b border-slate-100/85 flex flex-col md:flex-row items-center gap-3 justify-between">
          {/* Search Box */}
          <div className="relative w-full md:max-w-xs">
            <Search size={14} className="absolute left-3.5 top-3 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Search Name, Email, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 outline-none focus:border-[#6366F1] dark:focus:border-[#6366F1] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium"
            />
          </div>

          {/* Filter controls */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto items-center justify-end">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="p-1.5 text-xs border border-slate-200 dark:border-slate-750 rounded-lg outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-medium"
            >
              <option value="all">All Sectors</option>
              <option value="web_dev">Web Dev</option>
              <option value="ai_chatbot">AI Bot</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-1.5 text-xs border border-slate-200 dark:border-slate-750 rounded-lg outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="pending-review">Pending</option>
              <option value="accepted">Accepted</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="p-1.5 text-xs border border-slate-200 dark:border-slate-750 rounded-lg outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-medium"
            >
              <option value="newest">Newest First</option>
              <option value="price_high">Price High</option>
              <option value="score_high">Lead Score</option>
            </select>
          </div>
        </div>

        {/* Modal List Body */}
        <div className="flex-grow overflow-y-auto p-6 space-y-3">
          {processedEstimates.length > 0 ? (
            processedEstimates.map(est => {
              const categoryLabel = SERVICE_CATEGORIES[est.serviceCategory]?.label || est.serviceCategory;
              const packageLabel = SERVICE_CATEGORIES[est.serviceCategory]?.packages.find(p => p.id === est.servicePackage)?.label || est.servicePackage;
              
              let scoreColor = 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
              if (est.leadScore >= 75) scoreColor = 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
              else if (est.leadScore >= 45) scoreColor = 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';

              return (
                <div 
                  key={est.estimateId}
                  className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 bg-white dark:bg-slate-950 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-650 dark:text-slate-350 font-semibold uppercase">{est.estimateId}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">{new Date(est.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100">{est.clientName}</h4>
                    <p className="text-slate-555 dark:text-slate-400 font-medium">{est.company} • {est.email}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-left sm:text-right space-y-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-300 block">{categoryLabel} • {packageLabel}</span>
                      <div className="flex items-center gap-1.5 sm:justify-end">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${scoreColor}`}>
                          {est.leadScore}/100 Score
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${est.status === 'accepted' ? 'bg-emerald-50 text-emerald-800 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-805 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}>
                          {est.status}
                        </span>
                      </div>
                    </div>
                    <div className="h-8 w-px bg-slate-100 dark:bg-slate-800 hidden sm:block" />
                    <div className="text-right pl-2">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">Deal Total</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">${est.total.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex gap-1.5 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => onViewEstimate(est)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 font-semibold transition-all cursor-pointer"
                      title="View Full Proposal"
                    >
                      <Eye size={13} />
                    </button>
                    <button
                      onClick={() => onDuplicateConfig(est)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 font-semibold transition-all cursor-pointer"
                      title="Clone Config"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      onClick={() => onDownloadPDF(est)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 font-semibold transition-all cursor-pointer"
                      title="Download PDF Summary"
                    >
                      <Download size={13} />
                    </button>
                    <button
                      onClick={() => onDeleteEstimate(est.estimateId)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 transition-all cursor-pointer"
                      title="Delete Estimate"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-800 dark:text-slate-200 font-bold">
                <Search size={18} />
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">No Estimates Logged</h4>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-xs mx-auto">
                Run a scoping flow in the Proposal Generator to log estimate profiles.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
