import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, 
  Sparkles, 
  ArrowRight, 
  Code2, 
  Layers, 
  Gauge, 
  ArrowUpRight 
} from 'lucide-react';

import { 
  PORTFOLIO_PROJECTS, 
  PORTFOLIO_STATS, 
  TECH_CATEGORIES, 
  TIMELINE_MILESTONES 
} from '../data/portfolioData';

import SEO from '../components/SEO';
import PageTransition from '../components/PageTransition';
import Button from '../components/Button';
import Card from '../components/Card';

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Filter Categories dynamically
  const categoriesList = useMemo(() => {
    const cats = PORTFOLIO_PROJECTS.map(p => p.category);
    return ['all', ...new Set(cats)];
  }, []);

  // Filtered projects list based on search and category tab
  const filteredProjects = useMemo(() => {
    return PORTFOLIO_PROJECTS.filter(project => {
      const matchesCategory = selectedCategory === 'all' || project.category === selectedCategory;
      const matchesSearch = 
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.features.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <PageTransition>
      <SEO title="Premium Portfolio Hub" />
      <div className="space-y-24 pb-16">
        
        {/* HERO SECTION */}
        <section className="relative text-center py-20 px-4 max-w-4xl mx-auto space-y-8">
          {/* Background Ambient Glows */}
          <div className="absolute -top-12 left-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl opacity-60 pointer-events-none dark:bg-indigo-400/5" />
          <div className="absolute -top-6 right-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl opacity-60 pointer-events-none dark:bg-purple-400/5" />

          {/* Sparkle Badge */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-indigo-755 dark:text-indigo-300 text-[10px] font-extrabold uppercase tracking-wider"
          >
            <Sparkles size={11} className="animate-pulse" />
            Vite + React 19 + Tailwind v4
          </motion.div>

          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-black tracking-tight leading-none text-slate-900 dark:text-white">
              SaaS Engineering <br />
              <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                Portfolio Hub
              </span>
            </h1>
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
              Explore a collection of production-quality client-side software modules. Powered by responsive layouts, persistent storage models, and rich microinteractions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3.5 pt-2">
            <Button 
              variant="primary" 
              size="lg" 
              onClick={() => navigate('/estimator')}
              icon={ArrowRight}
            >
              Launch Estimator Tool
            </Button>
            <Button 
              variant="secondary" 
              size="lg" 
              onClick={() => navigate('/store')}
            >
              Explore SaaS Store
            </Button>
          </div>
        </section>

        {/* STATISTICS DASHBOARD */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-7xl mx-auto">
          {PORTFOLIO_STATS.map((stat, idx) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
            >
              <Card padding="md" className="text-center space-y-1 glow-primary hover:-translate-y-0.5 w-full">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                  {stat.label}
                </span>
                <span className="text-lg md:text-xl font-black text-slate-800 dark:text-slate-200 block">
                  {stat.value}
                </span>
              </Card>
            </motion.div>
          ))}
        </section>

        {/* PORTFOLIO GRID & INTEGRATIONS */}
        <section className="space-y-8 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50">
                Integrated Application Modules
              </h2>
              <p className="text-xs text-slate-450 dark:text-slate-400 font-medium">
                Filter by service classification or search using key features.
              </p>
            </div>

            {/* Search and Category Filter Container */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              {/* Search input */}
              <div className="relative w-full sm:max-w-xs">
                <Search size={14} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  placeholder="Search features or tools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-205 dark:border-slate-700 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              {/* Categories list */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full sm:w-auto p-2.5 text-xs border border-slate-200 dark:border-slate-750 rounded-xl outline-none cursor-pointer bg-white dark:bg-slate-900 text-slate-705 dark:text-slate-300 font-medium"
              >
                <option value="all">All Tech Packages</option>
                {categoriesList.filter(c => c !== 'all').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Grid list of projects */}
          {filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => {
                const IconComponent = project.icon;
                
                // Set color theme styles dynamically
                const cardBorderColor = 
                  project.color === 'emerald' ? 'hover:border-emerald-500/50' :
                  project.color === 'sky' ? 'hover:border-sky-500/50' :
                  project.color === 'amber' ? 'hover:border-amber-500/50' :
                  project.color === 'purple' ? 'hover:border-purple-500/50' :
                  'hover:border-indigo-500/50';

                const iconBgColor = 
                  project.color === 'emerald' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' :
                  project.color === 'sky' ? 'bg-sky-50 dark:bg-sky-950/20 text-sky-655 dark:text-sky-400' :
                  project.color === 'amber' ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400' :
                  project.color === 'purple' ? 'bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400' :
                  'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400';

                return (
                  <Card 
                    key={project.id}
                    onClick={() => navigate(project.path)}
                    padding="md"
                    className={`flex flex-col justify-between h-[360px] cursor-pointer border border-transparent ${cardBorderColor} hover:shadow-lg transition-all duration-300 relative group overflow-hidden`}
                  >
                    {/* Glowing effect inside card */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 dark:bg-indigo-400/5 rounded-full blur-xl group-hover:scale-150 transition-all duration-500 pointer-events-none" />

                    <div className="space-y-4">
                      {/* Card Header */}
                      <div className="flex items-center justify-between">
                        <div className={`p-2.5 rounded-xl ${iconBgColor} shadow-sm w-fit`}>
                          <IconComponent size={20} />
                        </div>
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 bg-slate-100/80 dark:bg-slate-800 px-2 py-0.5 rounded uppercase tracking-wider">
                          {project.category}
                        </span>
                      </div>

                      {/* Card Content */}
                      <div className="space-y-2">
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex items-center gap-1.5 leading-tight">
                          {project.title}
                          <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-0.5 group-hover:translate-y-0 shrink-0" />
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                          {project.desc}
                        </p>
                      </div>
                    </div>

                    {/* Features checklist footer */}
                    <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/40 pt-4 mt-auto">
                      <div className="flex flex-wrap gap-1">
                        {project.features.slice(0, 3).map((feat, idx) => (
                          <span key={idx} className="text-[9px] font-semibold text-slate-550 dark:text-slate-400 bg-slate-100/50 dark:bg-slate-850 px-2 py-0.5 rounded border border-slate-200/10">
                            • {feat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="py-12">
              <Card padding="lg" className="max-w-md mx-auto text-center space-y-4">
                <p className="text-xs text-slate-400 dark:text-slate-500 leading-normal">
                  No application modules match your search filter values. Check the spelling or clear the tags.
                </p>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                >
                  Clear Active Filters
                </Button>
              </Card>
            </div>
          )}
        </section>

        {/* TECHNICAL STACKS CATEGORIES */}
        <section className="bg-slate-100/50 dark:bg-slate-900/20 border-y border-slate-200/40 dark:border-slate-800/40 py-16">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                Architectural <br />
                Stack Design
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
                This project represents a modular, single-page application integrating multiple SaaS systems under a unified state management layer.
              </p>
            </div>

            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TECH_CATEGORIES.map((cat, index) => (
                <Card key={cat.id} padding="md" className="space-y-2 glow-primary hover:-translate-y-0.5">
                  <div className="flex items-center gap-2 text-indigo-650 dark:text-indigo-400">
                    {index === 0 ? <Code2 size={16} /> : index === 1 ? <Layers size={16} /> : <Gauge size={16} />}
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-205">{cat.title}</h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {cat.desc}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* PROJECT ROADMAP TIMELINE */}
        <section className="space-y-12 max-w-3xl mx-auto px-4">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-55">Project Development Milestones</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">A look at the execution timeline and phase checklist.</p>
          </div>

          <div className="relative border-l border-slate-200 dark:border-slate-800 ml-4 space-y-8">
            {TIMELINE_MILESTONES.map((mile, idx) => {
              const IconComp = mile.icon;
              return (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, x: -15 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="relative pl-8"
                >
                  {/* Timeline point */}
                  <span className="absolute -left-3.5 top-1.5 w-7 h-7 rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-slate-200 dark:border-slate-850 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-sm">
                    <IconComp size={12} />
                  </span>
                  
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest font-mono block">
                      {mile.date}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{mile.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {mile.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-650 text-white rounded-3xl p-8 md:p-12 space-y-6 shadow-xl relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />

            <div className="space-y-3 relative z-10">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Scoping a Custom SaaS Project?
              </h2>
              <p className="text-xs md:text-sm text-indigo-100 max-w-md mx-auto leading-relaxed">
                Use the B2B Cost Estimator to draft technical parameters, calculate team resources, and compile signature-ready agreements instantly.
              </p>
            </div>

            <div className="pt-2 relative z-10 flex justify-center">
              <Button 
                variant="glass" 
                size="lg" 
                onClick={() => navigate('/estimator')}
                icon={ArrowRight}
              >
                Go to Cost Calculator
              </Button>
            </div>
          </div>
        </section>

      </div>
    </PageTransition>
  );
}
