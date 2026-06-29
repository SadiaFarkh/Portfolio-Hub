import React from 'react';
import { FileText } from 'lucide-react';
import { SERVICE_CATEGORIES, ADDONS } from '../data/servicesData';

export default function PriceLedger({
  activePackage,
  serviceCategory,
  selectedAddons,
  timelineMode,
  timelineWeeks,
  calculations,
  projectTier
}) {
  if (!activePackage) {
    return (
      <div className="py-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex items-center justify-center mx-auto text-slate-300">
          <FileText size={20} />
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-555 leading-relaxed px-4">
          Select project specs in the generator workspace to populate the estimate ledger.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Project Tier Classification Premium Badge */}
      {projectTier && (
        <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">Project Class Tier</span>
          <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide border shadow-sm ${projectTier.color}`}>
            {projectTier.name} Tier
          </span>
        </div>
      )}

      {/* Selected Items Ledger */}
      <div className="space-y-3.5 text-xs">
        {/* Core Package */}
        <div className="flex justify-between items-start gap-3">
          <div className="space-y-0.5">
            <span className="font-bold text-slate-900 dark:text-slate-100 block leading-tight">{activePackage.label}</span>
            <span className="text-[10px] text-slate-455 dark:text-slate-400 font-medium">{SERVICE_CATEGORIES[serviceCategory]?.label}</span>
          </div>
          <span className="font-extrabold text-slate-800 dark:text-slate-200">${activePackage.price.toLocaleString()}</span>
        </div>

        {/* Add-ons */}
        {selectedAddons.length > 0 && (
          <div className="space-y-2.5 pl-3 border-l-2 border-slate-200 dark:border-slate-800">
            {selectedAddons.map(addonId => {
              const addon = ADDONS.find(a => a.id === addonId);
              if (!addon) return null;
              return (
                <div key={addonId} className="flex justify-between items-start gap-3 text-slate-600 dark:text-slate-400">
                  <span className="font-bold text-slate-700 dark:text-slate-300 block leading-tight">{addon.label}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">+${addon.price.toLocaleString()}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Timeline priority */}
        <div className="flex justify-between items-start gap-3 text-slate-600 dark:text-slate-400 pl-3 border-l-2 border-slate-200 dark:border-slate-800">
          <div className="space-y-0.5">
            <span className="font-bold text-slate-700 dark:text-slate-300 block leading-tight">Timeline scheduling</span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              {timelineMode === 'rush' ? 'Rush Priority (2 Weeks)' : `Standard Pace (${timelineWeeks} Weeks)`}
            </span>
          </div>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {timelineMode === 'rush' ? '1.25x' : '1.0x'}
          </span>
        </div>
      </div>

      <div className="h-px bg-slate-100 dark:bg-slate-800 my-4" />

      {/* Dynamic Pricing Breakdown with Percentages */}
      <div className="space-y-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/20 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
        <div className="flex justify-between items-center">
          <span>Base Service</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            ${calculations.basePrice.toLocaleString()} <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">({calculations.basePercent}%)</span>
          </span>
        </div>
        {calculations.addonPrice > 0 && (
          <div className="flex justify-between items-center">
            <span>Add-ons Total</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              +${calculations.addonPrice.toLocaleString()} <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">({calculations.addonPercent}%)</span>
            </span>
          </div>
        )}
        {calculations.rushPremium > 0 && (
          <div className="flex justify-between items-center text-emerald-700 dark:text-emerald-400">
            <span>Rush Premium</span>
            <span className="font-bold">
              +${calculations.rushPremium.toLocaleString()} <span className="text-[10px] text-emerald-500 font-medium">({calculations.rushPercent}%)</span>
            </span>
          </div>
        )}
      </div>

      {/* Estimated Development Hours count */}
      <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400 pt-1">
        <span>Estimated Development Hours</span>
        <span className="font-extrabold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-850 px-2.5 py-1 rounded-lg">
          {calculations.hours} hours
        </span>
      </div>

      <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-750 text-center space-y-1">
        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Calculated Total</span>
        <div className="text-2xl font-black text-slate-800 dark:text-slate-100">${calculations.total.toLocaleString()}</div>
      </div>
    </div>
  );
}
