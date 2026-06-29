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

export const MARKET_LOCATIONS = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad'];

export const INITIAL_PROVIDERS = [
  {
    id: 1,
    name: 'Muhammad Haris',
    category: 'Electrician',
    rating: 4.9,
    experience: 8,
    priceRange: '$$',
    hourlyRate: 15,
    city: 'Lahore',
    area: 'Gulberg',
    availability: 'Available',
    description: 'Certified industrial electrician specialized in home wiring audits, smart home appliance integrations, DB box installations, and short-circuit mapping.',
    skills: ['Home Wiring', 'DB Box Fixes', 'Smart Integration', 'Short-Circuit Audit'],
    reviewsCount: 34,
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
    description: 'Expert plumber specialized in high-pressure leak detection, toilet fixture repairs, drainage line clearing, and hot-water geyser installations.',
    skills: ['Leak Detection', 'Fixture Installation', 'Drain Clearing', 'Geyser Repairs'],
    reviewsCount: 22,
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
    area: 'F-8',
    availability: 'Available',
    description: 'Senior AC technician specializing in inverter AC compressor overhauls, refrigerant refilling, seasonal duct cleaning, and multi-split VRF systems installation.',
    skills: ['Inverter AC Repairs', 'Gas Refill', 'Duct Cleaning', 'VRF Installation'],
    reviewsCount: 45,
    reviews: [
      { id: 301, customerName: 'Saad Alvi', rating: 5, date: '20 May 2026', comment: 'Sajid is an AC master. Diagnosed our compressor issue in minutes and saved us the cost of buying a new unit.' }
    ]
  },
  {
    id: 4,
    name: 'Yasir Ali',
    category: 'Carpenter',
    rating: 4.6,
    experience: 5,
    priceRange: '$$',
    hourlyRate: 18,
    city: 'Rawalpindi',
    area: 'Saddar',
    availability: 'Busy',
    description: 'Detailed custom wooden furniture repair technician, specialized in modular cabinet fittings, locks restoration, door alignment, and fine polish finishing.',
    skills: ['Wooden Fitting', 'Lock Restoration', 'Door Alignment', 'Fine Polish'],
    reviewsCount: 18,
    reviews: [
      { id: 401, customerName: 'Fatima Shah', rating: 4, date: '05 May 2026', comment: 'Good work on our study room bookshelf restoration.' }
    ]
  },
  {
    id: 5,
    name: 'Tariq Butt',
    category: 'Painter',
    rating: 4.8,
    experience: 7,
    priceRange: '$$',
    hourlyRate: 14,
    city: 'Lahore',
    area: 'DHA Phase 5',
    availability: 'Available',
    description: 'Professional wall texture painter, specialized in weather-sheet application, wall putty rendering, moisture dampness treatments, and premium vinyl coatings.',
    skills: ['Weather-Sheet', 'Wall Putty', 'Dampness Treatment', 'Texture Coating'],
    reviewsCount: 29,
    reviews: [
      { id: 501, customerName: 'Bilal Farooqi', rating: 5, date: '11 May 2026', comment: 'Tariq painted our dining hall. The wall texture coat is absolutely gorgeous. Zero mess left behind.' }
    ]
  },
  {
    id: 6,
    name: 'Kamran Shah',
    category: 'CCTV Installer',
    rating: 4.9,
    experience: 6,
    priceRange: '$$$',
    hourlyRate: 22,
    city: 'Karachi',
    area: 'Clifton',
    availability: 'Available',
    description: 'Certified home security engineer, specializing in IP camera networking, DVR/NVR configuration, mobile remote monitoring setups, and motion-sensor perimeter alarms.',
    skills: ['IP Cameras', 'NVR/DVR Config', 'Remote Mobile Setup', 'Motion Alarms'],
    reviewsCount: 15,
    reviews: [
      { id: 601, customerName: 'Ali Raza', rating: 5, date: '25 May 2026', comment: 'Installed 4 IP cameras. Wired it very cleanly and hooked it to my iPhone for global viewing. Highly skilled!' }
    ]
  },
  {
    id: 7,
    name: 'Asma Bibi',
    category: 'Home Cleaning',
    rating: 4.7,
    experience: 4,
    priceRange: '$',
    hourlyRate: 8,
    city: 'Islamabad',
    area: 'G-11',
    availability: 'Available',
    description: 'Expert home sanitation professional, specialized in deep carpet vacuuming, kitchen degreasing, bathroom disinfecting, and window glass polish treatments.',
    skills: ['Carpet Vacuum', 'Kitchen Degrease', 'Bathroom Disinfect', 'Glass Polish'],
    reviewsCount: 39,
    reviews: [
      { id: 701, customerName: 'Sarah Malik', rating: 5, date: '27 May 2026', comment: 'Extremely thorough cleaning. Kitchen is literally spotless now. Very polite and professional.' }
    ]
  },
  {
    id: 8,
    name: 'Professor Nadeem',
    category: 'Tutor',
    rating: 4.9,
    experience: 12,
    priceRange: '$$$',
    hourlyRate: 30,
    city: 'Lahore',
    area: 'Model Town',
    availability: 'Available',
    description: 'Senior educator specialized in high school physics and advanced mathematics (O/A Levels), focused on analytical concept clearing and exam preparation.',
    skills: ['A-Level Physics', 'Calculus Math', 'Concept Clearing', 'Exam Preparation'],
    reviewsCount: 52,
    reviews: [
      { id: 801, customerName: 'Hamza Alvi', rating: 5, date: '29 May 2026', comment: 'Nadeem tutored my son in calculus. Concepts cleared instantly and grades improved from C to A. Truly a great mentor!' }
    ]
  }
];
