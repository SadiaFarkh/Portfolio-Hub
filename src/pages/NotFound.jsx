import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';
import SEO from '../components/SEO';
import PageTransition from '../components/PageTransition';
import Button from '../components/Button';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <PageTransition>
      <SEO title="404 - Not Found" />
      <div className="max-w-md mx-auto py-24 px-6 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto shadow-md">
          <AlertCircle size={32} />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100">Page Not Found</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            The link you followed may be broken or the page may have been relocated. Verify the target coordinates and try again.
          </p>
        </div>
        <div className="pt-2">
          <Button 
            variant="primary" 
            onClick={() => navigate('/')} 
            icon={Home}
          >
            Return to Homepage
          </Button>
        </div>
      </div>
    </PageTransition>
  );
}
