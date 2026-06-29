import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trash2, 
  TrendingUp, 
  FileText, 
  ChevronRight, 
  Printer, 
  X, 
  BarChart3, 
  Download, 
  Sun, 
  Moon,
  CheckCircle,
  ArrowLeft
} from 'lucide-react';

import { 
  SERVICE_CATEGORIES, 
  ADDONS 
} from '../data/servicesData';

import ProposalPaper from './ProposalPaper';
import Toast from './Toast';
import SuccessScreen from './SuccessScreen';
import PastEstimatesModal from './PastEstimatesModal';
import PriceLedger from './PriceLedger';
import DashboardView from './DashboardView';
import EstimatorWizard from './EstimatorWizard';

export default function LeadEstimator() {
  // Navigation: 'estimator' or 'dashboard'
  const [activeTab, setActiveTab] = useState('estimator');

  // Theme state: 'light' or 'dark'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  // Apply theme to document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Estimator Form States
  const [step, setStep] = useState(1);
  const [serviceCategory, setServiceCategory] = useState('');
  const [servicePackage, setServicePackage] = useState('');
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [timelineMode, setTimelineMode] = useState('standard');
  
  // Lead Contact Form States
  const [clientName, setClientName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [projectBrief, setProjectBrief] = useState('');
  
  // Validation error states
  const [emailError, setEmailError] = useState('');
  const [briefError, setBriefError] = useState('');
  const [nameError, setNameError] = useState('');
  const [companyError, setCompanyError] = useState('');

  // Proposal State (Generated / Submitted estimate)
  const [generatedEstimate, setGeneratedEstimate] = useState(null);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);
  const [existingDuplicate, setExistingDuplicate] = useState(null);

  // Dashboard & Estimates Database
  const [estimates, setEstimates] = useState([]);
  
  // Search, Filters & Sorting in Dashboard / Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Toast System
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState('success');

  // Mobile Drawer collapsible state
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // History Modal state
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // Form Submission & Success states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessScreen, setIsSuccessScreen] = useState(false);

  // Database Load
  useEffect(() => {
    const stored = localStorage.getItem('agency-estimates');
    if (stored) {
      try {
        setEstimates(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse estimates history:', e);
      }
    }
  }, []);

  // Save estimates database helper
  const saveEstimatesToStorage = (newEstimates) => {
    setEstimates(newEstimates);
    localStorage.setItem('agency-estimates', JSON.stringify(newEstimates));
  };

  // State to hold the active estimate during PDF rendering (allows asynchronous off-screen capture)
  const [pdfTargetEstimate, setPdfTargetEstimate] = useState(null);

  // Dynamic html2pdf Loader
  const loadHtml2Pdf = () => {
    return new Promise((resolve) => {
      if (window.html2pdf) {
        resolve(window.html2pdf);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = () => {
        resolve(window.html2pdf);
      };
      script.onerror = () => {
        resolve(null);
      };
      document.body.appendChild(script);
    });
  };

  // Handle PDF Export trigger
  const handleDownloadPDF = async (record) => {
    if (!record) return;
    triggerToast('Generating PDF proposal summary...', 'info');
    
    const html2pdf = await loadHtml2Pdf();
    if (!html2pdf) {
      triggerToast('Failed to load PDF generator library. Check your network connection.', 'error');
      return;
    }

    // Set target estimate to trigger useEffect rendering of the off-screen template
    setPdfTargetEstimate(record);
  };

  // Effect to perform PDF capture once the off-screen layout renders
  useEffect(() => {
    if (!pdfTargetEstimate) return;

    const generate = async () => {
      try {
        // Wait a short timeout for React to mount the off-screen layout in the DOM
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const element = document.getElementById('pdf-proposal-paper-export');
        if (!element) {
          triggerToast('PDF template element not found.', 'error');
          setPdfTargetEstimate(null);
          return;
        }

        const opt = {
          margin:       [8, 8, 8, 8],
          filename:     `ScopePilot_${pdfTargetEstimate.estimateId}.pdf`,
          image:        { type: 'jpeg', quality: 0.98 },
          html2canvas:  { 
            scale: 2, 
            useCORS: true, 
            letterRendering: true,
            scrollX: 0,
            scrollY: 0
          },
          jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        await window.html2pdf().set(opt).from(element).save();
        triggerToast('PDF Proposal summary downloaded!', 'success');
      } catch (err) {
        console.error(err);
        triggerToast('Error compiling PDF file.', 'error');
      } finally {
        setPdfTargetEstimate(null);
      }
    };

    generate();
  }, [pdfTargetEstimate]);

  // Draft Auto-Save: save drafts as states change
  useEffect(() => {
    if (!generatedEstimate) {
      const draftState = {
        serviceCategory,
        servicePackage,
        selectedAddons,
        timelineMode,
        clientName,
        email,
        company,
        projectBrief,
        step
      };
      localStorage.setItem('lead-estimator-draft', JSON.stringify(draftState));
    }
  }, [serviceCategory, servicePackage, selectedAddons, timelineMode, clientName, email, company, projectBrief, step, generatedEstimate]);

  // Draft Recovery on Mount
  useEffect(() => {
    const draft = localStorage.getItem('lead-estimator-draft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed.serviceCategory || parsed.clientName) {
          setServiceCategory(parsed.serviceCategory || '');
          setServicePackage(parsed.servicePackage || '');
          setSelectedAddons(parsed.selectedAddons || []);
          setTimelineMode(parsed.timelineMode || 'standard');
          setClientName(parsed.clientName || '');
          setEmail(parsed.email || '');
          setCompany(parsed.company || '');
          setProjectBrief(parsed.projectBrief || '');
          setStep(parsed.step || 1);
          
          triggerToast('Draft Restored Successfully', 'info');
        }
      } catch (e) {
        console.error('Failed to restore draft state:', e);
      }
    }
  }, []);

  // Show customized notification toast
  const triggerToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Clear current draft state
  const clearDraft = () => {
    localStorage.removeItem('lead-estimator-draft');
  };

  // Reset all fields
  const resetForm = () => {
    setStep(1);
    setServiceCategory('');
    setServicePackage('');
    setSelectedAddons([]);
    setTimelineMode('standard');
    setClientName('');
    setEmail('');
    setCompany('');
    setProjectBrief('');
    setGeneratedEstimate(null);
    setShowDuplicateWarning(false);
    setExistingDuplicate(null);
    setIsSuccessScreen(false);
    setIsSubmitting(false);
    clearDraft();
  };

  // Selected Service Package Details
  const activePackage = useMemo(() => {
    if (!serviceCategory || !servicePackage) return null;
    return SERVICE_CATEGORIES[serviceCategory]?.packages.find(p => p.id === servicePackage) || null;
  }, [serviceCategory, servicePackage]);

  // Live Pricing Calculations
  const calculations = useMemo(() => {
    if (!activePackage) {
      return { 
        subtotal: 0, 
        hours: 0, 
        basePrice: 0, 
        addonPrice: 0, 
        rushPremium: 0, 
        total: 0,
        basePercent: 0,
        addonPercent: 0,
        rushPercent: 0
      };
    }
    
    // Base Calculations
    const basePrice = activePackage.price;
    const baseHours = activePackage.hours;
    
    // Add-on Calculations
    const addonPrice = selectedAddons.reduce((sum, id) => {
      const addon = ADDONS.find(a => a.id === id);
      return sum + (addon ? addon.price : 0);
    }, 0);
    
    const addonHours = selectedAddons.reduce((sum, id) => {
      const addon = ADDONS.find(a => a.id === id);
      return sum + (addon ? addon.hours : 0);
    }, 0);

    const subtotal = basePrice + addonPrice;
    const hours = baseHours + addonHours;
    
    // Rush Premium calculations (25% on subtotal)
    const isRush = timelineMode === 'rush';
    const rushPremium = isRush ? Math.round(subtotal * 0.25) : 0;
    const total = subtotal + rushPremium;

    // Weight percentages calculation
    const basePercent = total > 0 ? Math.round((basePrice / total) * 100) : 0;
    const addonPercent = total > 0 ? Math.round((addonPrice / total) * 100) : 0;
    const rushPercent = total > 0 ? (isRush ? 100 - basePercent - addonPercent : 0) : 0;

    return {
      subtotal,
      hours,
      basePrice,
      addonPrice,
      rushPremium,
      total,
      basePercent,
      addonPercent,
      rushPercent
    };
  }, [activePackage, selectedAddons, timelineMode]);

  // Project Tier Classification
  const projectTier = useMemo(() => {
    const total = calculations.total;
    if (total === 0) return null;
    if (total < 3000) {
      return { name: 'Starter', color: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-900/30' };
    } else if (total >= 3000 && total < 7000) {
      return { name: 'Growth', color: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30' };
    } else if (total >= 7000 && total < 12000) {
      return { name: 'Professional', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30' };
    } else {
      return { name: 'Enterprise', color: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/20 dark:text-purple-405 dark:border-purple-900/30' };
    }
  }, [calculations.total]);

  // Standard Timeline Duration (in weeks)
  const timelineWeeks = useMemo(() => {
    const hours = calculations.hours;
    if (timelineMode === 'rush') return 2;
    // Standard timeline assumes ~30 development hours per week for project pace
    return Math.max(1, Math.ceil(hours / 30));
  }, [calculations.hours, timelineMode]);

  // Live Lead Scoring (0 to 100)
  const leadScore = useMemo(() => {
    let score = 0;
    
    // 1. Company Entered: 15 points
    if (company.trim().length >= 2) {
      score += 15;
    }
    
    // 2. Business Email domain: 35 points
    if (email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const genericDomains = [
        'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 
        'live.com', 'aol.com', 'icloud.com', 'mail.com', 
        'protonmail.com', 'proton.me', 'gmx.com', 'mail.ru'
      ];
      const domain = email.split('@')[1]?.toLowerCase();
      if (domain && !genericDomains.includes(domain)) {
        score += 35; // Corporate email domain
      } else {
        score += 10; // Generic email domain
      }
    }
    
    // 3. Project Brief Detail level: 30 points
    const briefLength = projectBrief.trim().length;
    if (briefLength >= 250) {
      score += 30;
    } else if (briefLength >= 100) {
      score += 20;
    } else if (briefLength >= 40) {
      score += 10;
    } else if (briefLength > 0) {
      score += 5;
    }
    
    // 4. Project Financial Scale: 20 points
    const totalCost = calculations.total;
    if (totalCost >= 8000) {
      score += 20;
    } else if (totalCost >= 4000) {
      score += 15;
    } else if (totalCost >= 1500) {
      score += 10;
    } else if (totalCost > 0) {
      score += 5;
    }
    
    return score;
  }, [company, email, projectBrief, calculations.total]);

  // Real-time Email Verification as user types
  const handleEmailChange = (val) => {
    setEmail(val);
    if (!val) {
      setEmailError('Business email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
      
      // Look for duplicate lead in local storage
      const matched = estimates.find(e => e.email.toLowerCase() === val.trim().toLowerCase());
      if (matched) {
        setExistingDuplicate(matched);
        setShowDuplicateWarning(true);
      } else {
        setExistingDuplicate(null);
        setShowDuplicateWarning(false);
      }
    }
  };

  const handleNameChange = (val) => {
    setClientName(val);
    if (val.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
    } else {
      setNameError('');
    }
  };

  const handleCompanyChange = (val) => {
    setCompany(val);
    if (val.trim().length < 2) {
      setCompanyError('Company name is required');
    } else {
      setCompanyError('');
    }
  };

  const handleBriefChange = (val) => {
    setProjectBrief(val);
    if (val.trim().length < 15) {
      setBriefError('Brief must be at least 15 characters to estimate accurately');
    } else {
      setBriefError('');
    }
  };

  // Check current step validation rules
  const isStepValid = useMemo(() => {
    if (step === 1) {
      return serviceCategory !== '' && servicePackage !== '';
    }
    if (step === 2) {
      return true; // add-ons optional
    }
    if (step === 3) {
      return true; // timeline has defaults
    }
    if (step === 4) {
      return (
        clientName.trim().length >= 2 &&
        email.trim() !== '' &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        company.trim().length >= 2 &&
        projectBrief.trim().length >= 15 &&
        !showDuplicateWarning // Block if duplicate email warning is active and not resolved
      );
    }
    return true;
  }, [step, serviceCategory, servicePackage, clientName, email, company, projectBrief, showDuplicateWarning]);

  // Generate Unique ID & Collision check
  const generateUniqueId = () => {
    let attempts = 0;
    while (attempts < 100) {
      const potentialId = `EST-${Math.floor(100000 + Math.random() * 900000)}`;
      const match = estimates.some(e => e.estimateId === potentialId);
      if (!match) return potentialId;
      attempts++;
    }
    return `EST-${Date.now().toString().slice(-6)}`;
  };

  // Submit and save estimate
  const handleSubmitEstimate = (bypassDuplicate = false) => {
    // Re-verify fields
    if (!isStepValid && !bypassDuplicate) {
      triggerToast('Please fix validation errors before submitting', 'error');
      return;
    }

    setIsSubmitting(true);

    const newId = generateUniqueId();
    const newRecord = {
      estimateId: newId,
      createdAt: new Date().toISOString(),
      status: 'pending-review',
      clientName: clientName.trim(),
      email: email.trim(),
      company: company.trim(),
      projectBrief: projectBrief.trim(),
      serviceCategory: serviceCategory,
      servicePackage: servicePackage,
      addons: selectedAddons,
      timeline: timelineMode,
      estimatedHours: calculations.hours,
      leadScore: leadScore,
      subtotal: calculations.subtotal,
      rushPremium: calculations.rushPremium,
      total: calculations.total
    };

    setTimeout(() => {
      // Save to array
      const updated = [newRecord, ...estimates];
      saveEstimatesToStorage(updated);
      
      // Clear auto-save draft
      clearDraft();
      
      // Set active proposal view
      setGeneratedEstimate(newRecord);
      setIsSubmitting(false);
      setIsSuccessScreen(true);
      triggerToast('Estimate Submitted & Logged Successfully!', 'success');
    }, 1500);
  };

  // Trigger loading existing estimate from duplicate card
  const handleViewExistingEstimate = () => {
    if (existingDuplicate) {
      setGeneratedEstimate(existingDuplicate);
      setStep(5);
      setShowDuplicateWarning(false);
      triggerToast('Loaded existing proposal for this email.', 'info');
    }
  };

  // Update proposal status in database
  const handleUpdateStatus = (id, newStatus) => {
    const updated = estimates.map(e => {
      if (e.estimateId === id) {
        return { ...e, status: newStatus };
      }
      return e;
    });
    saveEstimatesToStorage(updated);
    if (generatedEstimate && generatedEstimate.estimateId === id) {
      setGeneratedEstimate({ ...generatedEstimate, status: newStatus });
    }
    triggerToast(`Status updated to: ${newStatus}`, 'success');
  };

  // Delete estimate from database
  const handleDeleteEstimate = (id) => {
    if (confirm('Are you sure you want to delete this estimate? This action cannot be undone.')) {
      const updated = estimates.filter(e => e.estimateId !== id);
      saveEstimatesToStorage(updated);
      if (generatedEstimate && generatedEstimate.estimateId === id) {
        setGeneratedEstimate(null);
        setStep(1);
      }
      triggerToast('Estimate record deleted', 'info');
    }
  };

  // Duplicate an existing estimate configuration back into the estimator
  const handleDuplicateConfig = (record) => {
    setServiceCategory(record.serviceCategory || '');
    setServicePackage(record.servicePackage || '');
    setSelectedAddons(record.addons || []);
    setTimelineMode(record.timeline || 'standard');
    setClientName(record.clientName || '');
    setEmail(record.email || '');
    setCompany(record.company || '');
    setProjectBrief(record.projectBrief || '');
    setStep(1);
    setGeneratedEstimate(null);
    setActiveTab('estimator');
    triggerToast('Estimate configuration copied to form.', 'info');
  };

  // Add-on selection handler
  const handleToggleAddon = (id) => {
    if (selectedAddons.includes(id)) {
      setSelectedAddons(selectedAddons.filter(aId => aId !== id));
    } else {
      setSelectedAddons([...selectedAddons, id]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased selection:bg-slate-900 dark:selection:bg-slate-100 selection:text-white dark:selection:text-slate-900 pb-12 print:bg-white print:pb-0 transition-colors duration-300">
      
      {/* Premium API loading overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 z-55 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center text-white space-y-6">
          <div className="relative flex items-center justify-center w-24 h-24">
            <div className="absolute inset-0 rounded-full border-4 border-t-[#6366F1] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            <div className="absolute w-16 h-16 rounded-full border-4 border-indigo-400/30" />
            <div className="w-10 h-10 rounded-xl bg-[#6366F1] flex items-center justify-center text-white font-black text-sm shadow-md animate-pulse">
              SP
            </div>
          </div>
          <div className="text-center space-y-2 max-w-xs px-6">
            <h4 className="text-base font-bold animate-pulse text-slate-350 dark:text-slate-400">Submitting Estimate...</h4>
            <p className="text-xs text-slate-400 dark:text-slate-400">Registering project coordinates and compiling resource intelligence...</p>
          </div>
        </div>
      )}
      
      {/* Toast Notification Banner */}
      <Toast 
        message={toastMessage} 
        type={toastType} 
        onClose={() => setToastMessage(null)} 
      />

      {/* Main Premium Application Header */}
      <header className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 z-40 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full print:hidden transition-all">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-100 flex items-center justify-center text-white dark:text-slate-900 font-bold shadow-sm transition-all">
            SP
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">ScopePilot</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Enterprise Estimator & Deal Flow</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <nav className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl transition-all">
            <button 
              onClick={() => { setActiveTab('estimator'); }}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === 'estimator' 
                  ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-sm font-bold' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <BarChart3 size={14} />
              Proposal Generator
            </button>
            
            {/* History Modal Trigger */}
            <button 
              onClick={() => { setIsHistoryModalOpen(true); }}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-455 hover:text-slate-900 dark:hover:text-slate-105 transition-all duration-200 cursor-pointer"
            >
              <FileText size={14} />
              Past Estimates
            </button>

            <button 
              onClick={() => { setActiveTab('dashboard'); }}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-sm font-bold' 
                  : 'text-slate-600 dark:text-slate-455 hover:text-slate-900 dark:hover:text-slate-105'
              }`}
            >
              <TrendingUp size={14} />
              Deal Dashboard
              {estimates.length > 0 && (
                <span className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === 'dashboard' 
                    ? 'bg-slate-700 dark:bg-slate-500 text-white font-extrabold' 
                    : 'bg-slate-205 dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-extrabold'
                }`}>
                  {estimates.length}
                </span>
              )}
            </button>
          </nav>

          {/* Theme Toggle Switch */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-all cursor-pointer"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>
      </header>

      {/* Main Core Body Context */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-6 py-8 print:py-0 print:px-0">
        
        {activeTab === 'estimator' && (
          isSuccessScreen ? (
            <SuccessScreen
              generatedEstimate={generatedEstimate}
              onReset={resetForm}
              onViewProposal={() => {
                setIsSuccessScreen(false);
                setStep(5);
              }}
              onUpdateStatus={handleUpdateStatus}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 print:block">
            
              {/* Left Hand Core Steps - span 8 cols */}
              <div className="lg:col-span-8 space-y-6 print:w-full">
                <EstimatorWizard
                  step={step}
                  setStep={setStep}
                  serviceCategory={serviceCategory}
                  setServiceCategory={setServiceCategory}
                  servicePackage={servicePackage}
                  setServicePackage={setServicePackage}
                  selectedAddons={selectedAddons}
                  timelineMode={timelineMode}
                  setTimelineMode={setTimelineMode}
                  clientName={clientName}
                  company={company}
                  email={email}
                  projectBrief={projectBrief}
                  nameError={nameError}
                  companyError={companyError}
                  emailError={emailError}
                  briefError={briefError}
                  showDuplicateWarning={showDuplicateWarning}
                  existingDuplicate={existingDuplicate}
                  isStepValid={isStepValid}
                  timelineWeeks={timelineWeeks}
                  handleToggleAddon={handleToggleAddon}
                  handleEmailChange={handleEmailChange}
                  handleNameChange={handleNameChange}
                  handleCompanyChange={handleCompanyChange}
                  handleBriefChange={handleBriefChange}
                  handleViewExistingEstimate={handleViewExistingEstimate}
                  handleSubmitEstimate={handleSubmitEstimate}
                  calculations={calculations}
                />

                {/* ESTIMATOR STEP 5: PROPOSAL SHEET VISUALIZATION */}
                {step === 5 && generatedEstimate && (
                  <div className="space-y-6 animate-fadeIn">
                    {/* Dashboard Return Button Banner */}
                    <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 print:hidden transition-all">
                      <button
                        onClick={() => setStep(4)}
                        className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
                      >
                        <ArrowLeft size={14} />
                        Back to Contact Details
                      </button>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={resetForm}
                          className="px-3.5 py-1.5 rounded-lg border border-slate-205 dark:border-slate-700 text-xs font-bold text-slate-655 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
                        >
                          Create New Estimate
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(generatedEstimate)}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all cursor-pointer"
                        >
                          <Download size={13} />
                          Download PDF
                        </button>
                        <button
                          onClick={() => window.print()}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-200 transition-all cursor-pointer"
                        >
                          <Printer size={13} />
                          Print Proposal
                        </button>
                      </div>
                    </div>

                    {/* Core Proposal Paper layout */}
                    <div id="proposal-paper" className="transition-all duration-300">
                      <ProposalPaper est={generatedEstimate} />
                    </div>

                    {/* Proposal Action Footer Bar (Printable hidden) */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 print:hidden transition-all">
                      <div className="text-left">
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Proposal Action Matrix</span>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Approve proposal or set review timeline.</h4>
                      </div>

                      <div className="flex gap-3 w-full sm:w-auto">
                        {generatedEstimate.status !== 'accepted' ? (
                          <button
                            onClick={() => handleUpdateStatus(generatedEstimate.estimateId, 'accepted')}
                            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
                          >
                            <CheckCircle size={15} />
                            Accept & Sign Proposal
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUpdateStatus(generatedEstimate.estimateId, 'pending-review')}
                            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
                          >
                            Revert to Review Status
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleDeleteEstimate(generatedEstimate.estimateId)}
                          className="p-3 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-slate-205 dark:border-slate-700 rounded-xl transition-all cursor-pointer"
                          title="Delete estimate record"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Hand Sticky Calculations Sidebar - span 4 cols */}
              <div className="hidden lg:block lg:col-span-4 print:hidden">
                <div className="sticky top-28 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-6">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
                    Estimate Ledger
                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold rounded-full uppercase tracking-wider">
                      Live
                    </span>
                  </h3>

                  <PriceLedger
                    activePackage={activePackage}
                    serviceCategory={serviceCategory}
                    selectedAddons={selectedAddons}
                    timelineMode={timelineMode}
                    timelineWeeks={timelineWeeks}
                    calculations={calculations}
                    projectTier={projectTier}
                  />
                  
                  {/* Draft auto save indicator */}
                  <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1.5 justify-center border-t border-slate-105 dark:border-slate-800 pt-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Auto-saving draft locally...
                  </div>
                </div>
              </div>

              {/* Mobile Collapsible Bottom Drawer Trigger */}
              {activePackage && step <= 4 && (
                <div className="fixed bottom-0 left-0 right-0 z-35 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between shadow-2xl lg:hidden print:hidden">
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Live Estimate Ledger</span>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-slate-900 dark:text-slate-100">${calculations.total.toLocaleString()}</span>
                      {projectTier && (
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase border ${projectTier.color}`}>
                          {projectTier.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setIsMobileDrawerOpen(true)}
                    className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-[#6366F1] text-white text-xs font-bold shadow-md hover:bg-indigo-650 transition-all cursor-pointer"
                  >
                    View Details
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}

              {/* Mobile Drawer Collapsible Sheet Overlay & Panel */}
              {isMobileDrawerOpen && activePackage && step <= 4 && (
                <>
                  {/* Backdrop Overlay */}
                  <div 
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-45 lg:hidden print:hidden"
                  />
                  
                  {/* Collapsible drawer panel */}
                  <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800 max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl lg:hidden print:hidden">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Estimate Ledger Summary</h3>
                        <p className="text-[10px] text-slate-400 font-medium">Real-time breakdown of current choices</p>
                      </div>
                      <button 
                        onClick={() => setIsMobileDrawerOpen(false)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    
                    <div className="pt-2">
                      <PriceLedger
                        activePackage={activePackage}
                        serviceCategory={serviceCategory}
                        selectedAddons={selectedAddons}
                        timelineMode={timelineMode}
                        timelineWeeks={timelineWeeks}
                        calculations={calculations}
                        projectTier={projectTier}
                      />
                    </div>
                    
                    <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1.5 justify-center border-t border-slate-100 dark:border-slate-800 pt-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      Auto-saving draft locally...
                    </div>
                  </div>
                </>
              )}
            </div>
          )
        )}

        {/* AGENCY WORKSPACE DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <DashboardView
            estimates={estimates}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            sortBy={sortBy}
            setSortBy={setSortBy}
            onViewEstimate={(est) => {
              setGeneratedEstimate(est);
              setStep(5);
              setActiveTab('estimator');
            }}
            onDuplicateConfig={handleDuplicateConfig}
            onDeleteEstimate={handleDeleteEstimate}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </main>
      
      {/* History modal registry */}
      <PastEstimatesModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        estimates={estimates}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        onViewEstimate={(est) => {
          setGeneratedEstimate(est);
          setStep(5);
          setIsHistoryModalOpen(false);
          setActiveTab('estimator');
        }}
        onDuplicateConfig={(est) => {
          handleDuplicateConfig(est);
          setIsHistoryModalOpen(false);
        }}
        onDownloadPDF={handleDownloadPDF}
        onDeleteEstimate={handleDeleteEstimate}
      />

      {/* Off-screen PDF Render Target */}
      {pdfTargetEstimate && (
        <div style={{ position: 'fixed', left: '-9999px', top: '-9999px', width: '794px', zIndex: -1000 }}>
          <div id="pdf-proposal-paper-export" style={{ width: '794px' }}>
            <ProposalPaper est={pdfTargetEstimate} />
          </div>
        </div>
      )}
    </div>
  );
}
