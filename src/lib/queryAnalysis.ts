// Query analysis for intelligent lawyer recommendations

export interface QueryAnalysis {
  needsReferral: boolean;
  legalArea: string | null;
  location: string | null;
  isUrgent: boolean;
  specialistAreas?: string[];
}

export function isChequeBounceQuery(query: string): boolean {
  return /\b(che(?:que|ck)\s+(?:bounce\w*|dishonou?r\w*)|(?:section|sec\.?)\s*138|138\s*(?:ni|n\.i\.|negotiable)|ni act|negotiable instruments)\b/i.test(query);
}

// Intent patterns for detecting lawyer need
const LAWYER_NEED_PHRASES = [
  "need lawyer", "find advocate", "legal help", "hire lawyer",
  "need advocate", "find lawyer", "looking for lawyer", "recommend lawyer",
  "suggest advocate", "best lawyer", "top advocate", "lawyer near",
  "advocate for", "legal consultation", "need legal advice",
  "consult a lawyer", "speak to advocate", "talk to lawyer"
];

// Urgency indicators
const URGENCY_WORDS = [
  "urgent", "immediate", "emergency", "asap", "today", "now",
  "quickly", "fast", "help me", "please help", "critical"
];

// Legal area keywords mapping
const LEGAL_AREA_KEYWORDS: Record<string, string[]> = {
  criminal: [
    "fir", "420", "bail", "arrest", "police", "theft", "fraud", "murder",
    "kidnapping", "assault", "cheating", "ipc", "crpc", "criminal case",
    "anticipatory bail", "regular bail", "chargesheet", "cognizable",
    "non-bailable", "section 302", "section 376", "section 498a", "dowry"
  ],
  civil: [
    "property dispute", "civil suit", "contract", "damages", "injunction",
    "specific performance", "recovery", "breach of contract", "tort",
    "defamation", "trespass", "nuisance", "civil case", "decree",
    "cheque bounce", "cheque dishonour", "cheque dishonor", "section 138",
    "ni act", "negotiable instruments", "debt recovery", "money recovery",
    "loan recovery", "unpaid invoice"
  ],
  family: [
    "divorce", "custody", "maintenance", "domestic violence", "alimony",
    "child support", "marriage", "separation", "mutual consent", "498a",
    "cruelty", "dowry harassment", "hindu marriage act", "special marriage",
    "guardianship", "adoption", "matrimonial"
  ],
  corporate: [
    "company", "startup", "gst", "compliance", "mca", "incorporation",
    "partnership", "llp", "shareholders", "directors", "board resolution",
    "roc filing", "annual return", "trademark", "copyright", "patent"
  ],
  property: [
    "land", "real estate", "rera", "builder", "flat", "house", "plot",
    "registration", "sale deed", "gift deed", "will", "succession",
    "partition", "encroachment", "title", "mutation", "possession"
  ],
  labour: [
    "employee", "employer", "termination", "salary", "pf", "esi",
    "gratuity", "wrongful termination", "sexual harassment", "posh",
    "labour law", "industrial dispute", "workmen compensation"
  ],
  consumer: [
    "consumer complaint", "defective product", "deficient service",
    "consumer forum", "refund", "warranty", "consumer protection",
    "unfair trade practice", "misleading advertisement"
  ],
  tax: [
    "income tax", "gst", "tax notice", "assessment", "appeal",
    "tax evasion", "tax planning", "itat", "customs", "excise"
  ],
  cyber: [
    "cyber crime", "hacking", "online fraud", "data theft", "it act",
    "social media", "defamation online", "cyber stalking", "phishing"
  ],
  constitutional: [
    "fundamental rights", "writ petition", "pil", "article 21",
    "article 14", "high court", "supreme court", "constitutional"
  ]
};

// Major Indian cities and states for location detection
const INDIAN_LOCATIONS = [
  // Major cities
  "delhi", "mumbai", "bangalore", "bengaluru", "chennai", "kolkata",
  "hyderabad", "pune", "ahmedabad", "jaipur", "lucknow", "kanpur",
  "nagpur", "indore", "thane", "bhopal", "visakhapatnam", "pimpri",
  "patna", "vadodara", "ghaziabad", "ludhiana", "agra", "nashik",
  "faridabad", "meerut", "rajkot", "varanasi", "srinagar", "aurangabad",
  "dhanbad", "amritsar", "allahabad", "prayagraj", "ranchi", "howrah",
  "coimbatore", "jabalpur", "gwalior", "vijayawada", "jodhpur", "madurai",
  "raipur", "kota", "chandigarh", "guwahati", "solapur", "hubli",
  "tiruchirappalli", "bareilly", "mysore", "tiruppur", "gurgaon", "noida",
  // States
  "uttar pradesh", "maharashtra", "bihar", "west bengal", "madhya pradesh",
  "tamil nadu", "rajasthan", "karnataka", "gujarat", "andhra pradesh",
  "odisha", "telangana", "kerala", "jharkhand", "assam", "punjab",
  "chhattisgarh", "haryana", "delhi", "jammu", "kashmir", "uttarakhand",
  "himachal pradesh", "tripura", "meghalaya", "manipur", "nagaland",
  "goa", "arunachal pradesh", "mizoram", "sikkim"
];

/**
 * Extract location (city/state) from user query
 */
function extractLocation(query: string): string | null {
  const lowerQuery = query.toLowerCase();
  
  for (const location of INDIAN_LOCATIONS) {
    if (lowerQuery.includes(location)) {
      // Capitalize properly
      return location.split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
  }
  
  return null;
}

/**
 * Detect legal area from query
 */
function detectLegalArea(query: string): string | null {
  if (isChequeBounceQuery(query)) return 'criminal';
  const lowerQuery = query.toLowerCase();
  
  for (const [area, keywords] of Object.entries(LEGAL_AREA_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lowerQuery.includes(keyword)) {
        return area;
      }
    }
  }
  
  return null;
}

/**
 * Check if user needs lawyer referral
 */
function checkNeedsReferral(query: string): boolean {
  const lowerQuery = query.toLowerCase();
  return LAWYER_NEED_PHRASES.some(phrase => lowerQuery.includes(phrase));
}

/**
 * Check if query is urgent
 */
function checkIsUrgent(query: string): boolean {
  const lowerQuery = query.toLowerCase();
  return URGENCY_WORDS.some(word => lowerQuery.includes(word));
}

/**
 * Analyze user query for lawyer recommendations
 * Designed to be fast (<50ms)
 */
export function analyzeLegalQuery(userQuery: string): QueryAnalysis {
  const needsReferral = checkNeedsReferral(userQuery);
  const legalArea = detectLegalArea(userQuery);
  const location = extractLocation(userQuery);
  const isUrgent = checkIsUrgent(userQuery);
  
  return {
    needsReferral,
    legalArea,
    location,
    isUrgent
    , ...(isChequeBounceQuery(userQuery) ? { specialistAreas: ['criminal', 'cheque-bounce', 'debt-recovery', 'cheque bounce', 'debt recovery'] } : {})
  };
}

/**
 * Check if we should show lawyer recommendations
 */
export function shouldShowLawyerRecommendations(analysis: QueryAnalysis): boolean {
  // Show recommendations if:
  // 1. User explicitly asked for a lawyer
  // 2. Any legal area was detected (always show location-wise lawyers)
  // 3. User mentioned a specific location with legal context
  return (
    analysis.needsReferral ||
    analysis.legalArea !== null ||
    (analysis.location !== null && analysis.legalArea !== null)
  );
}
