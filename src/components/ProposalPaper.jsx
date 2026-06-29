import React from 'react';
import { 
  SERVICE_CATEGORIES, 
  ADDONS, 
  getIntelligenceForEstimate, 
  getRoiMetricsForEstimate, 
  getLeadScoreDetailsForEstimate 
} from '../data/servicesData';

export default function ProposalPaper({ est }) {
  if (!est) return null;
  const intel = getIntelligenceForEstimate(est);
  const roi = getRoiMetricsForEstimate(est);
  const scoreDetails = getLeadScoreDetailsForEstimate(est);

  // Category and package labels
  const categoryLabel = SERVICE_CATEGORIES[est.serviceCategory]?.label || est.serviceCategory;
  const packageObj = SERVICE_CATEGORIES[est.serviceCategory]?.packages.find(p => p.id === est.servicePackage);
  const packageLabel = packageObj?.label || est.servicePackage;
  const packagePrice = packageObj?.price || 0;
  const packageHours = packageObj?.hours || 0;

  return (
    <div className="bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-sm p-8 md:p-12 space-y-8 relative overflow-hidden print:border-none print:shadow-none print:p-0">
      {/* Background elegant corporate accent watermark */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 dark:bg-slate-950 rounded-full blur-3xl opacity-50 pointer-events-none" />
      
      {/* Proposal Status Tag */}
      <div className="absolute top-8 right-8 text-right print:hidden">
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${
          est.status === 'accepted' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-extrabold' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 font-extrabold'
        }`}>
          {est.status}
        </span>
      </div>

      {/* Proposal Header */}
      <div className="flex flex-col md:flex-row justify-between gap-6 pb-8 border-b border-slate-100">
        <div>
          <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white text-xl font-bold shadow-sm">
            SP
          </div>
          <h2 className="text-2xl font-bold mt-4 text-slate-900 tracking-tight">Project Scope Proposal</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 font-mono mt-1 uppercase">ESTIMATE CODE: {est.estimateId}</p>
        </div>
        
        <div className="text-left md:text-right text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 space-y-1.5 md:self-end font-medium">
          <p><strong>Created:</strong> {new Date(est.createdAt).toLocaleDateString()}</p>
          <p><strong>Valid Until:</strong> {new Date(new Date(est.createdAt).getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</p>
          <p><strong>Issued By:</strong> ScopePilot Advisory</p>
        </div>
      </div>

      {/* Client & Vendor Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Client Information</span>
          <h4 className="text-sm font-bold text-slate-900">{est.clientName}</h4>
          <p className="text-xs font-semibold text-slate-750 dark:text-slate-300">{est.company}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500">{est.email}</p>
        </div>
        <div className="space-y-2 text-left md:text-right">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Lead & Scope Analytics</span>
          <div className="flex items-center md:justify-end gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 font-semibold">Lead Score Fit:</span>
            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${scoreDetails.color}`}>
              {est.leadScore}/100
            </span>
          </div>
          <div className="flex items-center md:justify-end gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 font-semibold">Project Tier:</span>
            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
              est.total < 3000 ? 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200' :
              est.total < 7000 ? 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200' :
              est.total < 12000 ? 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200' :
              'bg-slate-900 text-white border-slate-900'
            }`}>
              {
                est.total < 3000 ? 'Starter' :
                est.total < 7000 ? 'Growth' :
                est.total < 12000 ? 'Professional' :
                'Enterprise'
              }
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500"><strong>Capacity Cap:</strong> {est.estimatedHours} Hours</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500"><strong>Timeline Pace:</strong> {est.timeline === 'rush' ? 'Rush Execution' : 'Standard Execution'}</p>
        </div>
      </div>

      {/* Project Brief Section */}
      <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 border border-slate-100 space-y-2">
        <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider">Project Brief & Objectives</h4>
        <p className="text-xs text-slate-600 dark:text-slate-400 dark:text-slate-550 leading-relaxed italic">"{est.projectBrief}"</p>
      </div>

      {/* Detailed Cost Breakdown Table */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider">Detailed Scope Cost Breakdown</h4>
        <div className="overflow-hidden border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-900 font-bold bg-slate-50 dark:bg-slate-950">
                <th className="py-3 px-4">Deliverable Item</th>
                <th className="py-3 px-4 text-right">Dev Hours</th>
                <th className="py-3 px-4 text-right">Investment</th>
              </tr>
            </thead>
            <tbody>
              {/* Base Package Row */}
              <tr className="border-b border-slate-100 font-medium">
                <td className="py-3.5 px-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{categoryLabel}</span>
                    <span className="text-slate-300 hidden sm:inline">•</span>
                    <span className="text-slate-600 dark:text-slate-400 dark:text-slate-500 font-medium">{packageLabel}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-right text-slate-500 dark:text-slate-400 dark:text-slate-500">
                  {packageHours} hrs
                </td>
                <td className="py-3.5 px-4 text-right font-bold text-slate-800 dark:text-slate-200">
                  ${packagePrice.toLocaleString()}
                </td>
              </tr>
              
              {/* Addons Rows */}
              {est.addons && est.addons.map(addonId => {
                const addon = ADDONS.find(a => a.id === addonId);
                if (!addon) return null;
                return (
                  <tr key={addonId} className="border-b border-slate-100 text-slate-600 dark:text-slate-400 dark:text-slate-500">
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-700 dark:text-slate-300">{addon.label}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-500 dark:text-slate-400 dark:text-slate-500">+{addon.hours} hrs</td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-800 dark:text-slate-200">+${addon.price.toLocaleString()}</td>
                  </tr>
                );
              })}

              {/* Subtotal Row */}
              <tr className="border-b border-slate-200 bg-slate-50 dark:bg-slate-950 dark:bg-slate-900/30 font-bold">
                <td className="py-3 px-4 text-slate-700 dark:text-slate-300">Subtotal Scope Scale</td>
                <td className="py-3 px-4 text-right text-slate-500 dark:text-slate-400 dark:text-slate-500">{est.estimatedHours} hrs</td>
                <td className="py-3 px-4 text-right text-slate-900">${est.subtotal.toLocaleString()}</td>
              </tr>

              {/* Rush Premium Row */}
              {est.rushPremium > 0 && (
                <tr className="border-b border-slate-200 text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950">
                  <td className="py-3 px-4 font-semibold">Rush prioritization premium (+25%)</td>
                  <td className="py-3 px-4 text-right text-slate-500 dark:text-slate-400 dark:text-slate-500 font-medium font-sans">Guaranteed 2 Wk cap</td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">+${est.rushPremium.toLocaleString()}</td>
                </tr>
              )}

              {/* Total Investment Row */}
              <tr className="bg-slate-900 text-white font-bold text-xs">
                <td className="py-4 px-4">Total Estimated Investment (USD)</td>
                <td className="py-4 px-4 text-right font-medium">{est.estimatedHours} hrs</td>
                <td className="py-4 px-4 text-right text-sm font-bold">${est.total.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Milestone Pricing Schedule */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider">Milestone Payment Schedule</h4>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          {[
            { title: 'Phase 1: Kickoff', share: 0.2, desc: 'Discovery, UX prototyping, database design.' },
            { title: 'Phase 2: Alpha App', share: 0.3, desc: 'Core architecture development, layout coding.' },
            { title: 'Phase 3: Beta Integration', share: 0.4, desc: 'Integrations, vector databases, LLM connections.' },
            { title: 'Phase 4: Launch QC', share: 0.1, desc: 'Speed optimizations, cross-device testing, handoff.' }
          ].map((m, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-950 dark:bg-slate-900/30 space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300 block leading-tight">{m.title}</span>
              <span className="text-[10px] font-bold text-slate-900 block bg-slate-200 dark:bg-slate-700/60 w-fit px-1.5 py-0.5 rounded">
                {(m.share * 100)}% Match (${Math.round(est.total * m.share).toLocaleString()})
              </span>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 dark:text-slate-500 leading-normal">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Project Intelligence Recommendation Box */}
      {intel && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
          {/* Tech Stack */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Recommended Tech Stack</span>
            <div className="flex flex-wrap gap-1.5">
              {intel.techStack.map((tech, i) => (
                <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded text-[10px] border border-slate-200">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Team Allocation */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Assigned Resource Team</span>
            <div className="space-y-1 text-slate-650 dark:text-slate-400 dark:text-slate-500 font-medium">
              {intel.team.map((t, i) => (
                <p key={i} className="text-[11px] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                  {t}
                </p>
              ))}
            </div>
          </div>

          {/* Delivery Risk assessment */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Risk Management Advisory</span>
            <div className="space-y-1 text-slate-650 dark:text-slate-400 dark:text-slate-500 font-medium leading-relaxed">
              {intel.risks.map((risk, i) => (
                <p key={i} className="text-[11px] text-slate-500 dark:text-slate-400 dark:text-slate-500 font-medium">
                  • {risk}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ROI / Value Metrics Section on Proposal */}
      {roi.length > 0 && (
        <div className="space-y-3 pt-6 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider">Included Value & ROI Metrics</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {roi.map((m, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-950/20 space-y-1">
                <span className="font-bold text-slate-700 dark:text-slate-300 block leading-tight flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                  {m.title}
                </span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 dark:text-slate-500 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Signatures Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-200">
        <div className="space-y-4">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Client Signature</p>
          <div className="h-16 border-b border-slate-300 flex items-end pb-1 font-serif text-slate-800 dark:text-slate-200 relative">
            {est.status === 'accepted' ? (
              <div className="relative">
                <span className="text-lg italic text-slate-800 dark:text-slate-200 font-bold opacity-80 select-none">{est.clientName}</span>
                <span className="absolute -top-6 left-0 text-[9px] font-mono text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-sans uppercase">Signed Digitally</span>
              </div>
            ) : (
              <span className="text-xs text-slate-300 italic">Awaiting Acceptance</span>
            )}
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 dark:text-slate-500">
            <span>Authorized Representative</span>
            <span>Date: {est.status === 'accepted' ? new Date().toLocaleDateString() : '____/____/______'}</span>
          </div>
        </div>
        <div className="space-y-4">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Provider Signature</p>
          <div className="h-16 border-b border-slate-300 flex items-end pb-1 font-serif text-slate-800 dark:text-slate-200 relative font-sans">
            <div className="relative">
              <span className="text-lg italic text-slate-755 dark:text-slate-300 font-bold opacity-80 select-none">ScopePilot Advisory</span>
              <span className="absolute -top-6 left-0 text-[9px] font-mono text-slate-600 dark:text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950 border border-slate-200 px-1.5 py-0.5 rounded font-sans uppercase">System Verified</span>
            </div>
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 dark:text-slate-500">
            <span>Lead Solutions Architect</span>
            <span>Date: {new Date(est.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Footer signoff layout */}
      <div className="flex flex-col sm:flex-row justify-between items-center pt-8 border-t border-slate-100 gap-4 text-xs text-slate-400 dark:text-slate-500 font-medium">
        <p>© {new Date().getFullYear()} ScopePilot. Proposal estimate created client-side.</p>
        <div className="flex gap-4">
          <span className="cursor-default">Verified Digital Contract</span>
          <span className="text-slate-300">|</span>
          <span className="cursor-default">Enterprise Ready</span>
        </div>
      </div>
    </div>
  );
}
