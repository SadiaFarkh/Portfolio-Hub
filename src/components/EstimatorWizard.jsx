import React from 'react';
import { 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Clock, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Eye 
} from 'lucide-react';
import { 
  SERVICE_CATEGORIES, 
  ADDONS, 
  TIMELINE_OPTIONS 
} from '../data/servicesData';

export default function EstimatorWizard({
  step,
  setStep,
  serviceCategory,
  setServiceCategory,
  servicePackage,
  setServicePackage,
  selectedAddons,
  timelineMode,
  setTimelineMode,
  clientName,
  company,
  email,
  projectBrief,
  nameError,
  companyError,
  emailError,
  briefError,
  showDuplicateWarning,
  existingDuplicate,
  isStepValid,
  timelineWeeks,
  handleToggleAddon,
  handleEmailChange,
  handleNameChange,
  handleCompanyChange,
  handleBriefChange,
  handleViewExistingEstimate,
  handleSubmitEstimate
}) {
  return (
    <div className="space-y-6">
      {/* Step indicator bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between print:hidden">
        {[
          { s: 1, label: 'Scope' },
          { s: 2, label: 'Add-ons' },
          { s: 3, label: 'Timeline' },
          { s: 4, label: 'Details' }
        ].map((item, idx) => {
          const isCompleted = step > item.s;
          const isActive = step === item.s;
          return (
            <React.Fragment key={item.s}>
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-300 border ${
                  isCompleted 
                    ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-100 ring-4 ring-emerald-50/50' 
                    : isActive 
                    ? 'bg-[#6366F1] text-white border-[#6366F1] shadow-md shadow-indigo-100 ring-4 ring-indigo-50 dark:ring-indigo-950/20' 
                    : 'bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800'
                }`}>
                  {isCompleted ? <Check size={14} strokeWidth={3} /> : item.s}
                </div>
                <span className={`text-xs font-bold hidden sm:inline transition-colors duration-300 ${
                  isCompleted ? 'text-emerald-600' : isActive ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'
                }`}>
                  {item.label}
                </span>
              </div>
              {idx < 3 && (
                <div className={`flex-1 h-0.5 mx-2 transition-all duration-300 ${
                  step > item.s ? 'bg-emerald-300' : 'bg-slate-100 dark:bg-slate-800'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* ESTIMATOR STEP 1: SERVICE CATEGORY & PACKAGE */}
      {step === 1 && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-6">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Step 1 of 4</span>
            <h2 className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-100">Select Project Category & Package</h2>
            <p className="text-sm text-slate-500 dark:text-slate-405 mt-1">Choose the service category that matches your core project objectives.</p>
          </div>

          {/* Category Selection Tab Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(SERVICE_CATEGORIES).map((cat) => {
              const IconComp = cat.icon;
              const isSelected = serviceCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setServiceCategory(cat.id);
                    setServicePackage(''); // Reset package when category changes
                  }}
                  className={`flex flex-col text-left p-5 rounded-xl border transition-all duration-205 cursor-pointer ${
                    isSelected 
                      ? 'border-slate-900 dark:border-slate-100 bg-slate-105 dark:bg-slate-800/80 ring-2 ring-slate-200 dark:ring-slate-700' 
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-650 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  <div className={`p-2.5 rounded-lg w-fit ${
                    isSelected 
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-550 dark:text-slate-400'
                  }`}>
                    <IconComp size={20} />
                  </div>
                  <span className="text-sm font-bold mt-4 text-slate-900 dark:text-slate-100">{cat.label}</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">{cat.description}</p>
                </button>
              );
            })}
          </div>

          {/* Packages available for category */}
          {serviceCategory && (
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Available Packages</h3>
              <div className="grid grid-cols-1 gap-3">
                {SERVICE_CATEGORIES[serviceCategory].packages.map((pkg) => {
                  const isPkgSelected = servicePackage === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      onClick={() => { setServicePackage(pkg.id); }}
                      className={`flex flex-col md:flex-row md:items-center justify-between text-left p-5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        isPkgSelected 
                          ? 'border-slate-900 dark:border-slate-100 bg-slate-105 dark:bg-slate-800/80 ring-2 ring-slate-200 dark:ring-slate-700' 
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-650 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }`}
                    >
                      <div className="space-y-1 md:max-w-xl">
                        <div className="flex items-center gap-2">
                          {isPkgSelected && <div className="w-2 h-2 rounded-full bg-slate-900 dark:bg-slate-100" />}
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{pkg.label}</span>
                        </div>
                        <p className="text-xs text-slate-555 dark:text-slate-400 leading-relaxed">{pkg.description}</p>
                      </div>
                      <div className="mt-3 md:mt-0 flex items-center gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-800">
                        <div className="text-right">
                          <span className="text-xs text-slate-400 dark:text-slate-500 block font-medium">Estimated Investment</span>
                          <span className="text-base font-extrabold text-slate-800 dark:text-slate-200">${pkg.price.toLocaleString()}</span>
                        </div>
                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                        <div className="text-right">
                          <span className="text-xs text-slate-400 dark:text-slate-500 block font-medium">Dev Capacity</span>
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{pkg.hours} hrs</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actions footer */}
          <div className="flex justify-end pt-4">
            <button
              onClick={() => setStep(2)}
              disabled={!isStepValid}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm text-white transition-all cursor-pointer ${
                isStepValid 
                  ? 'bg-slate-900 dark:bg-slate-100 hover:bg-slate-855 dark:hover:bg-slate-200 text-white dark:text-slate-900' 
                  : 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              Configure Add-ons
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ESTIMATOR STEP 2: ADDONS & CUSTOMIZATIONS */}
      {step === 2 && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-6">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Step 2 of 4</span>
            <h2 className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-100">Select Add-ons & Service Extensions</h2>
            <p className="text-sm text-slate-500 dark:text-slate-405 mt-1">Enhance your core deliverable with verified digital agency upgrades.</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {ADDONS.map((addon) => {
              const isChecked = selectedAddons.includes(addon.id);
              return (
                <div
                  key={addon.id}
                  onClick={() => handleToggleAddon(addon.id)}
                  className={`flex flex-col md:flex-row md:items-center justify-between p-5 rounded-xl border transition-all duration-200 cursor-pointer ${
                    isChecked 
                      ? 'border-slate-900 dark:border-slate-100 bg-slate-105 dark:bg-slate-800/80 ring-2 ring-slate-200 dark:ring-slate-700' 
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-650 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-905'
                  }`}
                >
                  <div className="flex gap-4 items-start md:max-w-xl">
                    <div className="mt-1">
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                        isChecked 
                          ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900' 
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950'
                      }`}>
                        {isChecked && <Check size={12} strokeWidth={3} />}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{addon.label}</span>
                      <p className="text-xs text-slate-555 dark:text-slate-400 leading-relaxed">{addon.description}</p>
                    </div>
                  </div>
                  
                  <div className="mt-3 md:mt-0 ml-9 md:ml-0 flex items-center gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-150 dark:border-slate-800">
                    <div className="text-right">
                      <span className="text-xs text-slate-400 dark:text-slate-500 block font-medium">Rate Adjustment</span>
                      <span className="text-sm font-bold text-slate-805 dark:text-slate-200">+${addon.price.toLocaleString()}</span>
                    </div>
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />
                    <div className="text-right">
                      <span className="text-xs text-slate-400 dark:text-slate-500 block font-medium">Resources</span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">+{addon.hours} hrs</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setStep(1)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-405 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <ArrowLeft size={14} />
              Back to Packages
            </button>
            <button
              onClick={() => setStep(3)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm text-white bg-slate-900 dark:bg-slate-100 hover:bg-slate-855 dark:hover:bg-slate-200 dark:text-slate-900 transition-all cursor-pointer"
            >
              Set Project Timeline
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ESTIMATOR STEP 3: TIMELINE & URGENCY */}
      {step === 3 && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-6">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Step 3 of 4</span>
            <h2 className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-100">Choose Execution Schedule</h2>
            <p className="text-sm text-slate-500 dark:text-slate-405 mt-1">Select the timeline prioritization for your project launch.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Standard Card */}
            <button
              onClick={() => setTimelineMode('standard')}
              className={`flex flex-col text-left p-6 rounded-xl border transition-all duration-200 cursor-pointer ${
                timelineMode === 'standard' 
                  ? 'border-slate-900 dark:border-slate-100 bg-slate-105 dark:bg-slate-805/40 ring-2 ring-slate-200 dark:ring-slate-700' 
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-650 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className={`p-2 rounded-lg ${
                  timelineMode === 'standard' 
                    ? 'bg-slate-900 dark:bg-slate-105 text-white dark:text-slate-900' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}>
                  <Clock size={18} />
                </div>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">1.0x Rate Multiplier</span>
              </div>
              <span className="text-base font-bold mt-5 text-slate-900 dark:text-slate-100">{TIMELINE_OPTIONS.standard.label}</span>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1 bg-slate-100 dark:bg-slate-800 w-fit px-2 py-0.5 rounded">
                Est. Delivery: {timelineWeeks} weeks
              </span>
              <p className="text-xs text-slate-555 dark:text-slate-400 mt-3 leading-relaxed">{TIMELINE_OPTIONS.standard.description}</p>
            </button>

            {/* Rush Card */}
            <button
              onClick={() => setTimelineMode('rush')}
              className={`flex flex-col text-left p-6 rounded-xl border transition-all duration-200 relative cursor-pointer ${
                timelineMode === 'rush' 
                  ? 'border-emerald-500 bg-[#F0FDF4] dark:bg-emerald-950/20 ring-2 ring-emerald-100 dark:ring-emerald-900/30' 
                  : 'border-slate-200 dark:border-slate-800 hover:border-emerald-200 hover:bg-slate-50 dark:bg-slate-955 dark:hover:bg-slate-900'
              }`}
            >
              {/* Premium Badge */}
              <span className="absolute -top-3 left-6 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold uppercase tracking-wide">
                Rush Premium (1.25x)
              </span>
              
              <div className="flex items-center justify-between w-full">
                <div className={`p-2 rounded-lg ${
                  timelineMode === 'rush' 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-550 dark:text-slate-400'
                }`}>
                  <Calendar size={18} />
                </div>
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">2 Weeks Fixed</span>
              </div>
              <span className="text-base font-bold mt-5 text-slate-900 dark:text-slate-100">{TIMELINE_OPTIONS.rush.label}</span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-1 bg-emerald-50 dark:bg-emerald-950/40 w-fit px-2 py-0.5 rounded">
                Delivery Guaranteed
              </span>
              <p className="text-xs text-slate-555 dark:text-slate-405 mt-3 leading-relaxed">{TIMELINE_OPTIONS.rush.description}</p>
            </button>
          </div>

          {/* Actions Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setStep(2)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-405 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <ArrowLeft size={14} />
              Back to Add-ons
            </button>
            <button
              onClick={() => setStep(4)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm text-white bg-slate-900 dark:bg-slate-100 hover:bg-slate-855 dark:hover:bg-slate-200 dark:text-slate-900 transition-all cursor-pointer"
            >
              Contact Information
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ESTIMATOR STEP 4: LEAD CONTACT FORM */}
      {step === 4 && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-6">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Step 4 of 4</span>
            <h2 className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-100">Client Registration & Project Brief</h2>
            <p className="text-sm text-slate-500 dark:text-slate-405 mt-1">Provide your business coordinates for dynamic lead scoring and proposal locking.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="client-name" className="text-xs font-bold text-slate-900 dark:text-slate-100">Full Name *</label>
              <input
                id="client-name"
                type="text"
                placeholder="John Doe"
                value={clientName}
                onChange={(e) => handleNameChange(e.target.value)}
                className={`w-full p-3 text-sm rounded-xl border outline-none transition-all ${
                  nameError 
                    ? 'border-rose-500 dark:border-rose-500 bg-rose-50/20 dark:bg-rose-950/20' 
                    : 'border-slate-250 dark:border-slate-700 focus:border-slate-900 dark:focus:border-slate-100 focus:ring-1 focus:ring-slate-200 dark:focus:ring-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400'
                }`}
              />
              {nameError && <p className="text-xs text-rose-500 font-semibold">{nameError}</p>}
            </div>

            {/* Company Name */}
            <div className="space-y-1.5">
              <label htmlFor="company-name" className="text-xs font-bold text-slate-900 dark:text-slate-100">Company Name *</label>
              <input
                id="company-name"
                type="text"
                placeholder="Acme Corp"
                value={company}
                onChange={(e) => handleCompanyChange(e.target.value)}
                className={`w-full p-3 text-sm rounded-xl border outline-none transition-all ${
                  companyError 
                    ? 'border-rose-500 dark:border-rose-500 bg-rose-50/20 dark:bg-rose-950/20' 
                    : 'border-slate-250 dark:border-slate-700 focus:border-slate-900 dark:focus:border-slate-100 focus:ring-1 focus:ring-slate-200 dark:focus:ring-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400'
                }`}
              />
              {companyError && <p className="text-xs text-rose-500 font-semibold">{companyError}</p>}
            </div>

            {/* Email Address */}
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="business-email" className="text-xs font-bold text-slate-900 dark:text-slate-100">Business Email *</label>
              <input
                id="business-email"
                type="email"
                placeholder="john@company.com"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                className={`w-full p-3 text-sm rounded-xl border outline-none transition-all ${
                  emailError 
                    ? 'border-rose-500 dark:border-rose-505 bg-rose-50/20 dark:bg-rose-950/20' 
                    : 'border-slate-250 dark:border-slate-700 focus:border-slate-900 dark:focus:border-slate-100 focus:ring-1 focus:ring-slate-200 dark:focus:ring-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400'
                }`}
              />
              {emailError && <p className="text-xs text-rose-500 font-semibold">{emailError}</p>}
            </div>
          </div>

          {/* Project Brief */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label htmlFor="project-brief" className="text-xs font-bold text-slate-900 dark:text-slate-100">Project Brief / Description *</label>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">{projectBrief.length} chars (min 15)</span>
            </div>
            <textarea
              id="project-brief"
              rows={4}
              placeholder="Please detail technical constraints, platform targets, vector search needs, design directions, etc..."
              value={projectBrief}
              onChange={(e) => handleBriefChange(e.target.value)}
              className={`w-full p-3.5 text-sm rounded-xl border outline-none transition-all resize-none ${
                briefError 
                  ? 'border-rose-500 dark:border-rose-505 bg-rose-50/20 dark:bg-rose-950/20' 
                  : 'border-slate-250 dark:border-slate-700 focus:border-slate-900 dark:focus:border-slate-100 focus:ring-1 focus:ring-slate-200 dark:focus:ring-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400'
              }`}
            />
            {briefError && <p className="text-xs text-rose-500 font-semibold">{briefError}</p>}
          </div>

          {/* Duplicate Email Warning Display Card */}
          {showDuplicateWarning && existingDuplicate && (
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-xl p-5 flex gap-4">
              <AlertTriangle className="text-amber-650 dark:text-amber-550 shrink-0 mt-0.5" size={20} />
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">Duplicate Estimate Match Detected</h4>
                  <p className="text-xs text-amber-705 dark:text-amber-400 mt-1 leading-relaxed">
                    An active proposal record already exists under this client email: <strong>{email}</strong> (Issued ID: {existingDuplicate.estimateId}).
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={handleViewExistingEstimate}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    <Eye size={13} />
                    View Existing Proposal
                  </button>
                  <button
                    onClick={() => handleSubmitEstimate(true)}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 hover:bg-amber-100/50 dark:hover:bg-amber-900/30 text-xs font-semibold transition-all cursor-pointer"
                  >
                    Generate New Proposal Anyway
                  </button>
                  <button
                    onClick={() => { handleEmailChange(''); }}
                    className="px-3 py-1.5 rounded-lg text-amber-805 dark:text-amber-300 hover:underline text-xs font-medium cursor-pointer"
                  >
                    Use Different Email
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Actions Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setStep(3)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-405 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <ArrowLeft size={14} />
              Back to Timeline
            </button>
            <button
              onClick={() => handleSubmitEstimate(false)}
              disabled={!isStepValid}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white transition-all cursor-pointer ${
                isStepValid 
                  ? 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-650' 
                  : 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Generate Proposal
              <CheckCircle size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
