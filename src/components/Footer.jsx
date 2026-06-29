import React from 'react';
import { SOCIAL_LINKS } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer className="border-t border-slate-205 dark:border-slate-800/80 bg-white/40 dark:bg-slate-950/20 py-8 px-6 select-none mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <p>© {new Date().getFullYear()} Portfolio Hub. All modules compiled client-side.</p>
        <div className="flex gap-4">
          {SOCIAL_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-105 transition-colors"
              >
                <Icon size={14} />
                {link.name}
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
