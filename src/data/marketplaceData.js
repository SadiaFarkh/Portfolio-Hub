export const MARKET_CATEGORIES = [
  { id: 'electrician', name: 'Electrician', icon: 'zap' },
  { id: 'plumber', name: 'Plumber', icon: 'droplet' },
  { id: 'ac_tech', name: 'AC Technician', icon: 'wind' },
  { id: 'carpenter', name: 'Carpenter', icon: 'hammer' },
  { id: 'painter', name: 'Painter', icon: 'paint-brush' },
  { id: 'cctv', name: 'CCTV Installer', icon: 'video' },
  { id: 'cleaning', name: 'Home Cleaning', icon: 'sparkles' },
  { id: 'tutor', name: 'Tutor', icon: 'book-open' }
];

export const MARKET_LOCATIONS = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'New York',
  'London',
  'Dubai'
];

export const CURRENCY_MAPPINGS = {
  'Lahore': { code: 'PKR', symbol: 'Rs.', rate: 280 },
  'Karachi': { code: 'PKR', symbol: 'Rs.', rate: 280 },
  'Islamabad': { code: 'PKR', symbol: 'Rs.', rate: 280 },
  'Rawalpindi': { code: 'PKR', symbol: 'Rs.', rate: 280 },
  'Faisalabad': { code: 'PKR', symbol: 'Rs.', rate: 280 },
  'New York': { code: 'USD', symbol: '$', rate: 1 },
  'London': { code: 'GBP', symbol: '£', rate: 0.78 },
  'Dubai': { code: 'AED', symbol: 'AED ', rate: 3.67 }
};

export const INITIAL_PROVIDERS = [
  {
    id: 1,
    name: 'Engr. Muhammad Haris',
    category: 'Electrician',
    rating: 4.9,
    experience: 8,
    priceRange: '$$',
    hourlyRate: 15, // Base rate in USD, converted dynamically
    city: 'Lahore',
    area: 'Gulberg III',
    availability: 'Available',
    whatsapp: '923001234567',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&h=250&q=80',
    description: 'Certified industrial electrician specialized in smart home integrations, distribution board diagnostic overhauls, short-circuit mapping, and custom LED panel automation.',
    skills: ['Smart Home Automation', 'DB Box Diagnostic', 'Circuit Mapping', 'Solar Panel Wiring'],
    reviewsCount: 34,
    portfolio: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=300&q=80'
    ],
    reviews: [
      { id: 101, customerName: 'Zainab Qazi', rating: 5, date: '22 May 2026', comment: 'Haris was incredibly professional. He identified a serious short circuit in our DB box and solved it within an hour. Highly recommended!' },
      { id: 102, customerName: 'Imran Khan', rating: 4.8, date: '12 May 2026', comment: 'Very clean work. Solved our smart switches configuration issue.' }
    ]
  },
  {
    id: 2,
    name: 'Bilal Ahmad',
    category: 'Plumber',
    rating: 4.7,
    experience: 6,
    priceRange: '$$',
    hourlyRate: 12,
    city: 'Karachi',
    area: 'DHA Phase 6',
    availability: 'Available',
    whatsapp: '923219876543',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&h=250&q=80',
    description: 'Expert plumber specialized in high-pressure leak detection, concealed PPR/GI pipe fitting, modern bathroom sanitary installation, and automatic gas/electric geyser servicing.',
    skills: ['Leak Detection', 'PPR Pipe Fitting', 'Sanitary Install', 'Geyser Servicing'],
    reviewsCount: 22,
    portfolio: [
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=300&q=80'
    ],
    reviews: [
      { id: 201, customerName: 'Aisha Malik', rating: 5, date: '18 May 2026', comment: 'Bilal was fast and had all the tools needed. He fixed our master bathroom leakage quickly.' }
    ]
  },
  {
    id: 3,
    name: 'Sajid Mehmood',
    category: 'AC Technician',
    rating: 4.8,
    experience: 10,
    priceRange: '$$$',
    hourlyRate: 25,
    city: 'Islamabad',
    area: 'F-8 Sector',
    availability: 'Available',
    whatsapp: '923334567890',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=250&h=250&q=80',
    description: 'Senior HVAC technician specializing in inverter AC compressor overhauls, eco-friendly refrigerant gas refilling (R32/R410), seasonal duct cleaning, and multi-split VRF system mapping.',
    skills: ['Inverter AC Repairs', 'Gas Refill (R32)', 'Duct Deep Clean', 'VRF Architecture'],
    reviewsCount: 45,
    portfolio: [
      'https://images.unsplash.com/photo-1621905252507-b354bc25edac?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=300&q=80'
    ],
    reviews: [
      { id: 301, customerName: 'Saad Alvi', rating: 5, date: '20 May 2026', comment: 'Sajid is an AC master. Diagnosed our compressor issue in minutes and saved us the cost of buying a new unit.' }
    ]
  },
  {
    id: 4,
    name: 'Yasir Ali Carpentry',
    category: 'Carpenter',
    rating: 4.6,
    experience: 5,
    priceRange: '$$',
    hourlyRate: 18,
    city: 'Rawalpindi',
    area: 'Saddar Road',
    availability: 'Busy',
    whatsapp: '923123456789',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&h=250&q=80',
    description: 'Detailed custom wooden furniture designer, specialized in modular kitchen cabinets, Yale door lock installations, solid ash wood polish restoration, and door alignments.',
    skills: ['Modular Kitchens', 'Yale Lock Fitting', 'Ash Wood Polish', 'Door Realignment'],
    reviewsCount: 18,
    portfolio: [
      'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=300&q=80'
    ],
    reviews: [
      { id: 401, customerName: 'Fatima Shah', rating: 4, date: '05 May 2026', comment: 'Good work on our study room bookshelf restoration.' }
    ]
  },
  {
    id: 5,
    name: 'Tariq Butt & Sons',
    category: 'Painter',
    rating: 4.8,
    experience: 7,
    priceRange: '$$',
    hourlyRate: 14,
    city: 'Faisalabad',
    area: 'People\'s Colony',
    availability: 'Available',
    whatsapp: '923456789012',
    avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=250&h=250&q=80',
    description: 'Premium decorative painter, specialized in weather-sheet protective application, dampness/moisture chemical treatments, wall putty finishing, and high-end marble/velvet texture paints.',
    skills: ['Weather-Sheet Coating', 'Dampness Treatment', 'Putty Surface Finish', 'Velvet Texturing'],
    reviewsCount: 29,
    portfolio: [
      'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1507208773393-40d9fc670acf?auto=format&fit=crop&w=300&q=80'
    ],
    reviews: [
      { id: 501, customerName: 'Bilal Farooqi', rating: 5, date: '11 May 2026', comment: 'Tariq painted our dining hall. The wall texture coat is absolutely gorgeous. Zero mess left behind.' }
    ]
  },
  {
    id: 6,
    name: 'Jonathan Miller',
    category: 'CCTV Installer',
    rating: 4.9,
    experience: 9,
    priceRange: '$$$',
    hourlyRate: 35,
    city: 'New York',
    area: 'Manhattan',
    availability: 'Available',
    whatsapp: '12125550199',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=250&h=250&q=80',
    description: 'Professional security systems architect. Certified in enterprise IP camera networking, NVR server setups, Synology surveillance storage integration, and smart alarm configurations.',
    skills: ['IP Cameras Routing', 'Synology Storage', 'Perimeter Lasers', 'Remote Mobile Access'],
    reviewsCount: 42,
    portfolio: [
      'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&w=300&q=80'
    ],
    reviews: [
      { id: 601, customerName: 'David Vance', rating: 5, date: '10 June 2026', comment: 'Jonathan installed a 12-camera POE system. Everything is tidy, and the remote feed runs flawlessly on my iPad.' }
    ]
  },
  {
    id: 7,
    name: 'Eleanor Vance',
    category: 'Tutor',
    rating: 4.9,
    experience: 11,
    priceRange: '$$$',
    hourlyRate: 40,
    city: 'London',
    area: 'Kensington',
    availability: 'Available',
    whatsapp: '442079460192',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=250&h=250&q=80',
    description: 'Oxbridge graduate and senior academic tutor. Specializes in GCSE & A-Level Advanced Mathematics, Calculus, and Analytical Physics. Focuses on intuitive concept building.',
    skills: ['A-Level Mathematics', 'GCSE Physics Prep', 'Calculus Diagnostics', 'Oxbridge Prep'],
    reviewsCount: 58,
    portfolio: [
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=300&q=80'
    ],
    reviews: [
      { id: 701, customerName: 'Fiona Campbell', rating: 5, date: '15 June 2026', comment: 'Eleanor is an outstanding educator. My daughter achieved an A* in Mathematics thanks to her guidance.' }
    ]
  },
  {
    id: 8,
    name: 'Farhan Al-Saeed',
    category: 'Home Cleaning',
    rating: 4.8,
    experience: 5,
    priceRange: '$$',
    hourlyRate: 20,
    city: 'Dubai',
    area: 'Dubai Marina',
    availability: 'Available',
    whatsapp: '971501234567',
    avatar: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=250&h=250&q=80',
    description: 'Founder of Al-Saeed Eco Cleaners. Specializes in luxury villa deep sanitation, HEPA vacuum carpet treatments, kitchen chemical degreasing, and steam upholstery disinfecting.',
    skills: ['Eco Sanitation', 'HEPA Deep Vacuuming', 'Kitchen Degreasing', 'Steam Disinfecting'],
    reviewsCount: 31,
    portfolio: [
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=300&q=80'
    ],
    reviews: [
      { id: 801, customerName: 'Yasmin Al-Maktoum', rating: 5, date: '28 May 2026', comment: 'Extremely detailed cleaning service. Steam cleaning on our white carpets made them look brand new.' }
    ]
  }
];
