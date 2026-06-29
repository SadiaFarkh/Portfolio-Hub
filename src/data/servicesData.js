import { Layout, Cpu } from 'lucide-react';

export const SERVICE_CATEGORIES = {
  web_dev: {
    id: 'web_dev',
    label: 'Web Development',
    icon: Layout,
    description: 'Custom, responsive websites and full-stack web applications.',
    packages: [
      {
        id: 'landing_page',
        label: 'Landing Page',
        price: 1500,
        hours: 40,
        description: 'High-conversion single-page site with contact forms and integration.'
      },
      {
        id: 'ecommerce',
        label: 'E-Commerce Package',
        price: 4500,
        hours: 120,
        description: 'Complete online store with shopping cart, payments, and product admin.'
      },
      {
        id: 'saas_app',
        label: 'Custom SaaS Web App',
        price: 8500,
        hours: 240,
        description: 'Enterprise-grade multi-tenant web platform with custom backend.'
      }
    ]
  },
  ai_chatbot: {
    id: 'ai_chatbot',
    label: 'AI & Chatbots',
    icon: Cpu,
    description: 'Intelligent conversational interfaces and natural language processing.',
    packages: [
      {
        id: 'faq_bot',
        label: 'Basic FAQ Bot',
        price: 1200,
        hours: 35,
        description: 'Rule-based or simple NLP assistant trained on custom business FAQs.'
      },
      {
        id: 'rag_bot',
        label: 'Advanced RAG/LLM Bot',
        price: 4000,
        hours: 100,
        description: 'Vector-search powered bot integrated with your knowledge base and APIs.'
      }
    ]
  }
};

export const ADDONS = [
  {
    id: 'ui_ux',
    label: 'UI/UX Premium Design',
    price: 1200,
    hours: 20,
    description: 'Custom Figma designs, wireframes, and interactive prototype before dev starts.'
  },
  {
    id: 'seo',
    label: 'SEO Optimization Package',
    price: 800,
    hours: 10,
    description: 'On-page SEO, speed optimization, meta tags, schema markup, and sitemap registration.'
  },
  {
    id: 'support',
    label: '1-Year Support & Maintenance',
    price: 1500,
    hours: 15,
    description: 'Priority hosting support, monthly security patches, bug fixes, and minor updates.'
  }
];

export const TIMELINE_OPTIONS = {
  standard: {
    id: 'standard',
    label: 'Standard Execution',
    multiplier: 1.0,
    badge: 'Standard priority scheduling',
    description: 'Calculated project timeline based on technical resources and development cycles.'
  },
  rush: {
    id: 'rush',
    label: 'Rush Delivery',
    subLabel: 'Delivery Within 2 Weeks',
    multiplier: 1.25,
    badge: 'Premium scheduling & weekend sprint allocation',
    description: 'Fast-tracked delivery window. Developers allocated immediately.'
  }
};

// Pure helper to extract intelligence stack from a saved estimate
export const getIntelligenceForEstimate = (est) => {
  if (!est || !est.serviceCategory) return null;
  
  let techStack = [];
  let team = [];
  let risks = [];
  
  if (est.serviceCategory === 'web_dev') {
    if (est.servicePackage === 'landing_page') {
      techStack = ['React', 'Vite', 'Tailwind CSS', 'Framer Motion'];
      team = ['1 UI/UX Designer', '1 Frontend Engineer', '1 QA Specialist'];
      risks = ['Minimal scope risk. Ensure clear branding assets early.'];
    } else if (est.servicePackage === 'ecommerce') {
      techStack = ['Next.js 14', 'Tailwind CSS', 'Stripe API', 'Shopify Admin', 'PostgreSQL'];
      team = ['1 Project Manager', '1 UI/UX Designer', '1 Full-Stack Engineer', '1 QA Tester'];
      risks = ['Third-party payment gateways can delay timelines. Integration testing required.'];
    } else { // saas_app
      techStack = ['Next.js (App Router)', 'TypeScript', 'Tailwind CSS', 'Supabase Auth & DB', 'Node.js API'];
      team = ['1 Product Manager', '1 Lead UI/UX Designer', '2 Full-Stack Developers', '1 QA Engineer'];
      risks = ['Database schema complexity and authentication architecture might extend development phases.'];
    }
  } else if (est.serviceCategory === 'ai_chatbot') {
    if (est.servicePackage === 'faq_bot') {
      techStack = ['React', 'Tailwind CSS', 'Dialogflow / Wit.ai', 'Node.js Backend'];
      team = ['1 Conversational Designer', '1 Full-Stack Engineer', '1 QA Analyst'];
      risks = ['Intent recognition limitations can lead to fallback triggers. Standard FAQ logs needed.'];
    } else { // rag_bot
      techStack = ['Next.js 14', 'Python FastAPI', 'OpenAI API (GPT-4)', 'LangChain / LlamaIndex', 'Pinecone Vector DB'];
      team = ['1 AI/ML Engineer', '1 Full-Stack Engineer', '1 UI/UX Designer', '1 Data Engineer'];
      risks = ['Hallucination mitigation and context window size. High API usage cost risk. Data scrubbing required.'];
    }
  }
  
  if (est.timeline === 'rush') {
    risks.push('Accelerated timeline: Requires active participation with client feedback loop within 24h.');
  } else {
    risks.push('Standard execution: Adequate time built in for regression testing and full user feedback cycles.');
  }

  return { techStack, team, risks };
};

// Pure helper to extract ROI metrics from a saved estimate
export const getRoiMetricsForEstimate = (est) => {
  if (!est || !est.serviceCategory) return [];
  
  const list = [
    { title: 'Full QA review included', desc: 'Rigorous testing cycles across modern mobile, tablet, and desktop viewports.' }
  ];
  
  if (est.timeline === 'rush') {
    list.push({ title: 'Daily standups included', desc: 'Agile sprints with daily coordination standups and real-time development channel logs.' });
  }
  
  const total = est.total;
  let tierName = 'Starter';
  if (total >= 12000) tierName = 'Enterprise';
  else if (total >= 7000) tierName = 'Professional';
  else if (total >= 3000) tierName = 'Growth';

  if (tierName === 'Professional' || tierName === 'Enterprise') {
    list.push({ title: 'Architecture sign-off included', desc: 'Detailed database topology maps, scalability reviews, and system blueprints.' });
  }
  
  if (est.addons && est.addons.includes('support')) {
    list.push({ title: 'Deployment assistance included', desc: 'Domain DNS redirection support, SSL configuration, and production launch monitoring.' });
  }
  
  if (tierName !== 'Starter') {
    list.push({ title: 'Technical documentation included', desc: 'Interactive developer API schemas, codebase comments, and system architecture docs.' });
  }
  
  return list;
};

// Pure helper to extract lead score details from a saved estimate
export const getLeadScoreDetailsForEstimate = (est) => {
  if (!est) return { label: 'Unknown Fit', color: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300' };
  const score = est.leadScore;
  if (score >= 75) {
    return { label: 'Tier-A Lead (High Fit)', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  } else if (score >= 45) {
    return { label: 'Tier-B Lead (Medium Fit)', color: 'bg-amber-50 text-amber-700 border-amber-200' };
  } else {
    return { label: 'Tier-C Lead (Low Fit)', color: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
};
