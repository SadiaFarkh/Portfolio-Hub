import React, { useMemo } from 'react';
import { CheckCircle, Check, Eye } from 'lucide-react';
import { 
  SERVICE_CATEGORIES, 
  ADDONS, 
  getRoiMetricsForEstimate 
} from '../data/servicesData';

export default function SuccessScreen({ 
  generatedEstimate, 
  onReset, 
  onViewProposal, 
  onUpdateStatus 
}) {
  // Calculate proposal tier
  const proposalTier = useMemo(() => {
    if (!generatedEstimate) return null;
    const total = generatedEstimate.total;
    if (total < 3000) return { name: 'Starter', color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-350 border-slate-200 dark:border-slate-700 font-extrabold' };
    if (total < 7000) return { name: 'Growth', color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-350 border-slate-200 dark:border-slate-700 font-extrabold' };
    if (total < 12000) return { name: 'Professional', color: 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border-slate-900 dark:border-slate-200 font-extrabold' };
    return { name: 'Enterprise', color: 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border-slate-900 dark:border-slate-200 font-extrabold' };
  }, [generatedEstimate]);

  // Lead score fit details
  const successScoreColor = useMemo(() => {
    if (!generatedEstimate) return '';
    if (generatedEstimate.leadScore >= 75) return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-455 border-emerald-200 dark:border-emerald-900/30';
    if (generatedEstimate.leadScore >= 45) return 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-455 border-amber-200 dark:border-amber-900/30';
    return 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-455 border-rose-200 dark:border-rose-900/30';
  }, [generatedEstimate]);

  // Get active package object
  const pkgLabel = useMemo(() => {
    if (!generatedEstimate) return '';
    const cat = SERVICE_CATEGORIES[generatedEstimate.serviceCategory];
    const pkg = cat?.packages.find(p => p.id === generatedEstimate.servicePackage);
    return pkg ? pkg.label : generatedEstimate.servicePackage;
  }, [generatedEstimate]);

  // Value/ROI metrics
  const roiMetrics = useMemo(() => {
    if (!generatedEstimate) return [];
    return getRoiMetricsForEstimate(generatedEstimate);
  }, [generatedEstimate]);

  if (!generatedEstimate) return null;


  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-8 print:hidden">
      {/* Animated Checkmark and Title */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 shadow-md relative animate-pulse">
          <span className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping" />
          <CheckCircle size={40} className="relative" />
        </div>
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Project Estimate Secured</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Your configuration has been successfully saved to the agency registry.</p>
        </div>
        <div className="inline-block bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-350">
          Estimate ID: {generatedEstimate.estimateId}
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">Timestamp: {new Date(generatedEstimate.createdAt).toLocaleString()}</p>
      </div>

      {/* Summary Card Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 shadow-sm">
        {/* Details Column */}
        <div className="space-y-5">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-450 uppercase tracking-widest">Configuration Summary</h3>
          <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-400">
            <div className="flex justify-between items-center py-2.5 border-b border-slate-50 dark:border-slate-850">
              <span className="font-semibold text-slate-550 dark:text-slate-400">Core Package</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {pkgLabel}
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-slate-50 dark:border-slate-850">
              <span className="font-semibold text-slate-550 dark:text-slate-400">Add-ons Selected</span>
              <span className="font-bold text-slate-900 dark:text-slate-100 text-right">
                {generatedEstimate.addons.length > 0 
                  ? generatedEstimate.addons.map(id => ADDONS.find(a => a.id === id)?.label).join(', ')
                  : 'None'
                }
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-slate-50 dark:border-slate-850">
              <span className="font-semibold text-slate-550 dark:text-slate-400">Timeline pace</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {generatedEstimate.timeline === 'rush' ? 'Rush Execution (2 Weeks)' : 'Standard Pace'}
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-slate-50 dark:border-slate-850">
              <span className="font-semibold text-slate-550 dark:text-slate-400">Capacity Cap</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{generatedEstimate.estimatedHours} Hours</span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-slate-50 dark:border-slate-850">
              <span className="font-semibold text-slate-550 dark:text-slate-400">Lead Fit Score</span>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${successScoreColor}`}>
                {generatedEstimate.leadScore}/100 Fit
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Column */}
        <div className="space-y-5 md:border-l md:border-slate-200 dark:border-slate-800 md:pl-8 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-455 uppercase tracking-widest">Financial breakdown</h3>
            
            <div className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100/80 dark:border-slate-850">
              <div className="flex justify-between">
                <span>Base Package & Upgrades</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">${generatedEstimate.subtotal.toLocaleString()}</span>
              </div>
              {generatedEstimate.rushPremium > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>Rush Prioritization Premium</span>
                  <span className="font-bold">+${generatedEstimate.rushPremium.toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-1.5 mt-4">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Grand Total</span>
            <div className="text-3xl font-black text-slate-900 dark:text-slate-50">${generatedEstimate.total.toLocaleString()}</div>
            {proposalTier && (
              <span className={`inline-block px-3 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${proposalTier.color}`}>
                {proposalTier.name} Tier
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Dynamic ROI / Value Metrics Box */}
      {roiMetrics.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-5">
          <div>
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-450 uppercase tracking-widest">Included Value & ROI Metrics</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">These professional engineering services are guaranteed in your contract details.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {roiMetrics.map((m, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Check className="text-emerald-500 shrink-0" size={14} strokeWidth={3} />
                  {m.title}
                </span>
                <p className="text-[11px] text-slate-550 dark:text-slate-400 leading-relaxed pl-5">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Success Actions */}
      <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-4">
        <button
          onClick={onReset}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold text-xs text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 shadow-sm transition-all cursor-pointer"
        >
          Create New Estimate
        </button>
        
        <button
          onClick={onViewProposal}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold text-xs shadow-md transition-all cursor-pointer"
        >
          <Eye size={14} />
          View Complete Proposal Contract
        </button>

        {generatedEstimate.status !== 'accepted' && (
          <button
            onClick={() => onUpdateStatus(generatedEstimate.estimateId, 'accepted')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 hover:bg-emerald-700 dark:hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
          >
            <CheckCircle size={14} />
            Accept Project Bid
          </button>
        )}
      </div>
    </div>
  );
}
