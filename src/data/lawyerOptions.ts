// Lawyer form options and constants

export const SPECIALIZATIONS = [
  'Criminal Law',
  'Civil Law',
  'Family Law',
  'Corporate Law',
  'Intellectual Property',
  'Tax Law',
  'Labour Law',
  'Real Estate',
  'Consumer Protection',
  'Cyber Law',
  'Constitutional Law',
  'Banking & Finance',
  'Environmental Law',
] as const;

export const COURT_LEVELS = [
  'Supreme Court',
  'High Court',
  'District Court',
  'Tribunal',
] as const;

export const LANGUAGES = [
  'English',
  'Hindi',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayalam',
  'Marathi',
  'Gujarati',
  'Bengali',
  'Punjabi',
  'Urdu',
  'Odia',
] as const;

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

export const STATE_BAR_COUNCILS = [
  'Bar Council of Delhi',
  'Bar Council of Maharashtra & Goa',
  'Bar Council of Tamil Nadu',
  'Bar Council of Karnataka',
  'Bar Council of Uttar Pradesh',
  'Bar Council of West Bengal',
  'Bar Council of Gujarat',
  'Bar Council of Rajasthan',
  'Bar Council of Madhya Pradesh',
  'Bar Council of Punjab & Haryana',
  'Bar Council of Andhra Pradesh',
  'Bar Council of Telangana',
  'Bar Council of Kerala',
  'Bar Council of Bihar',
  'Bar Council of Odisha',
  'Bar Council of Jharkhand',
  'Bar Council of Chhattisgarh',
  'Bar Council of Assam',
  'Bar Council of Himachal Pradesh',
  'Bar Council of Uttarakhand',
] as const;

export const PREMIUM_PLANS = [
  { value: 'monthly', label: 'Monthly - ₹999', price: 999 },
  { value: 'quarterly', label: 'Quarterly - ₹2,499', price: 2499 },
  { value: 'annual', label: 'Annual - ₹9,999', price: 9999 },
] as const;

export type Specialization = typeof SPECIALIZATIONS[number];
export type CourtLevel = typeof COURT_LEVELS[number];
export type Language = typeof LANGUAGES[number];
export type IndianState = typeof INDIAN_STATES[number];
