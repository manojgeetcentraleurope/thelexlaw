export interface CityData {
  slug: string;
  name: string;
  alternateNames?: string[];
  state: string;
  highCourt: string;
  description: string;
  legalSpecialties: string[];
  keywords: string[];
}

export const legalHubCities: CityData[] = [
  {
    slug: 'delhi',
    name: 'Delhi',
    alternateNames: ['New Delhi', 'NCR'],
    state: 'Delhi',
    highCourt: 'Delhi High Court',
    description: 'Delhi, the national capital, houses the Supreme Court of India and Delhi High Court. Find expert lawyers for corporate law, constitutional matters, arbitration, and civil litigation.',
    legalSpecialties: ['Corporate Law', 'Constitutional Law', 'Arbitration', 'IPR', 'Tax Law'],
    keywords: ['best lawyer in Delhi', 'advocate Delhi', 'Delhi High Court lawyer', 'Supreme Court advocate', 'corporate lawyer Delhi', 'best advocate in New Delhi'],
  },
  {
    slug: 'mumbai',
    name: 'Mumbai',
    alternateNames: ['Bombay'],
    state: 'Maharashtra',
    highCourt: 'Bombay High Court',
    description: 'Mumbai, India\'s financial capital, is home to the Bombay High Court. Find top lawyers for commercial disputes, securities law, maritime law, and entertainment law.',
    legalSpecialties: ['Commercial Law', 'Securities', 'Maritime Law', 'Entertainment Law', 'Banking'],
    keywords: ['best lawyer in Mumbai', 'advocate Mumbai', 'Bombay High Court lawyer', 'corporate lawyer Mumbai', 'commercial lawyer Mumbai', 'best advocate Bombay'],
  },
  {
    slug: 'kolkata',
    name: 'Kolkata',
    alternateNames: ['Calcutta'],
    state: 'West Bengal',
    highCourt: 'Calcutta High Court',
    description: 'Kolkata houses one of India\'s oldest High Courts. Find experienced lawyers for civil litigation, labor disputes, property matters, and constitutional cases.',
    legalSpecialties: ['Civil Litigation', 'Labor Law', 'Property Law', 'Constitutional Law'],
    keywords: ['best lawyer in Kolkata', 'advocate Kolkata', 'Calcutta High Court lawyer', 'property lawyer Kolkata', 'civil lawyer Calcutta'],
  },
  {
    slug: 'chennai',
    name: 'Chennai',
    alternateNames: ['Madras'],
    state: 'Tamil Nadu',
    highCourt: 'Madras High Court',
    description: 'Chennai is home to the historic Madras High Court. Find specialists in intellectual property, corporate law, civil rights, and family law matters.',
    legalSpecialties: ['Intellectual Property', 'Corporate Law', 'Family Law', 'Civil Rights'],
    keywords: ['best lawyer in Chennai', 'advocate Chennai', 'Madras High Court lawyer', 'IP lawyer Chennai', 'family lawyer Chennai'],
  },
  {
    slug: 'prayagraj',
    name: 'Prayagraj',
    alternateNames: ['Allahabad'],
    state: 'Uttar Pradesh',
    highCourt: 'Allahabad High Court',
    description: 'Prayagraj (formerly Allahabad) hosts India\'s largest High Court by judge strength. Renowned for criminal law, constitutional matters, and civil litigation expertise.',
    legalSpecialties: ['Criminal Law', 'Constitutional Law', 'Civil Litigation', 'Writ Petitions', 'Land Disputes'],
    keywords: ['best lawyer in Prayagraj', 'best lawyer in Allahabad', 'advocate Prayagraj', 'Allahabad High Court lawyer', 'criminal lawyer Allahabad', 'best advocate Prayagraj', 'writ petition lawyer UP'],
  },
  {
    slug: 'bangalore',
    name: 'Bangalore',
    alternateNames: ['Bengaluru'],
    state: 'Karnataka',
    highCourt: 'Karnataka High Court',
    description: 'Bangalore, India\'s tech hub, has lawyers specializing in IT law, startup law, intellectual property, and corporate matters.',
    legalSpecialties: ['IT Law', 'Startup Law', 'Intellectual Property', 'Corporate Law', 'Venture Capital'],
    keywords: ['best lawyer in Bangalore', 'advocate Bangalore', 'Karnataka High Court lawyer', 'startup lawyer Bangalore', 'IT lawyer Bengaluru', 'tech lawyer Bangalore'],
  },
];

export const getCityBySlug = (slug: string): CityData | undefined => {
  return legalHubCities.find(city => city.slug === slug);
};

export const getAllCitySlugs = (): string[] => {
  return legalHubCities.map(city => city.slug);
};
