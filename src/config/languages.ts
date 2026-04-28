export type LanguageCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'ta'
  | 'te'
  | 'mr'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'or'
  | 'ur';

export interface LanguageOption {
  code: LanguageCode;
  label: string;      // English label
  native: string;     // Native script label
  // Full language name the AI should use when replying
  promptName: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English',   native: 'English',   promptName: 'English' },
  { code: 'hi', label: 'Hindi',     native: 'हिन्दी',      promptName: 'Hindi (Devanagari script)' },
  { code: 'bn', label: 'Bengali',   native: 'বাংলা',       promptName: 'Bengali (Bangla script)' },
  { code: 'ta', label: 'Tamil',     native: 'தமிழ்',       promptName: 'Tamil' },
  { code: 'te', label: 'Telugu',    native: 'తెలుగు',      promptName: 'Telugu' },
  { code: 'mr', label: 'Marathi',   native: 'मराठी',       promptName: 'Marathi (Devanagari)' },
  { code: 'gu', label: 'Gujarati',  native: 'ગુજરાતી',      promptName: 'Gujarati' },
  { code: 'kn', label: 'Kannada',   native: 'ಕನ್ನಡ',       promptName: 'Kannada' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം',     promptName: 'Malayalam' },
  { code: 'pa', label: 'Punjabi',   native: 'ਪੰਜਾਬੀ',       promptName: 'Punjabi (Gurmukhi)' },
  { code: 'or', label: 'Odia',      native: 'ଓଡ଼ିଆ',        promptName: 'Odia' },
  { code: 'ur', label: 'Urdu',      native: 'اردو',        promptName: 'Urdu (Nastaliq script)' },
];

export const getLanguage = (code: LanguageCode): LanguageOption =>
  LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
