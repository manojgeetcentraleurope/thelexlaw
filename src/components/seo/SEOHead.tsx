import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  jsonLd?: object;
}

const defaultKeywords = [
  'AI legal assistant India',
  'best lawyer in Allahabad',
  'best lawyer in Prayagraj',
  'India AI legal platform',
  'Indian law chatbot',
  'IPC sections explained',
  'CrPC procedures',
  'legal advice India',
  'advocate finder India',
  'law practice platform India',
  'legal templates India',
  'court case preparation',
  'Indian Penal Code',
  'Constitution of India',
  'legal research India',
  'best advocate Delhi',
  'best lawyer Mumbai',
  'best lawyer Bangalore',
  'best lawyer Kolkata',
  'best lawyer Chennai',
  'online legal consultation India',
  'free legal advice India',
];

export const SEOHead = ({
  title = 'TheLexLaw India | AI-Powered Legal Assistant',
  description = "India's first AI-powered legal practice platform. Get instant answers on IPC, CrPC, Constitution, family law, property disputes. Find best lawyers in Allahabad, Prayagraj, Delhi, Mumbai, and across India.",
  keywords = defaultKeywords,
  canonical,
  ogImage = 'https://lovable.dev/opengraph-image-p98pqg.png',
  ogType = 'website',
  author = 'TheLexLaw India',
  publishedTime,
  modifiedTime,
  noIndex = false,
  jsonLd,
}: SEOHeadProps) => {
  const fullTitle = title.includes('TheLexLaw') ? title : `${title} | TheLexLaw India`;
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://thelexlaw.lovable.app';
  const canonicalUrl = canonical || (typeof window !== 'undefined' ? window.location.href : baseUrl);

  // Default Organization JSON-LD
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    name: 'TheLexLaw India',
    description: "India's first AI-powered legal practice platform",
    url: baseUrl,
    logo: ogImage,
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    serviceType: ['Legal Consultation', 'Legal Research', 'Legal Education'],
    availableLanguage: ['English', 'Hindi'],
    priceRange: 'Free - Premium',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IN',
    },
    sameAs: [
      'https://twitter.com/TheLexLawIndia',
    ],
  };

  // WebSite schema for search
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'TheLexLaw India',
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords.join(', ')} />
      <meta name="author" content={author} />
      <link rel="canonical" href={canonicalUrl} />
      
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="TheLexLaw India" />
      <meta property="og:locale" content="en_IN" />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:site" content="@TheLexLawIndia" />
      
      {/* Article specific */}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
      {ogType === 'article' && <meta property="article:author" content={author} />}
      
      {/* Geographic */}
      <meta name="geo.region" content="IN" />
      <meta name="geo.placename" content="India" />
      
      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(organizationSchema)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(websiteSchema)}
      </script>
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
};

// Helper function to create Article JSON-LD
export const createArticleSchema = (article: {
  title: string;
  description: string;
  author: string;
  publishedTime: string;
  modifiedTime?: string;
  image?: string;
  url: string;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: article.title,
  description: article.description,
  author: {
    '@type': 'Person',
    name: article.author,
  },
  publisher: {
    '@type': 'Organization',
    name: 'TheLexLaw India',
    logo: {
      '@type': 'ImageObject',
      url: 'https://lovable.dev/opengraph-image-p98pqg.png',
    },
  },
  datePublished: article.publishedTime,
  dateModified: article.modifiedTime || article.publishedTime,
  image: article.image,
  mainEntityOfPage: article.url,
});

// Helper for Local Business schema (for city pages)
export const createLocalBusinessSchema = (city: string, state: string) => ({
  '@context': 'https://schema.org',
  '@type': 'LegalService',
  name: `TheLexLaw India - ${city}`,
  description: `Find the best lawyers and legal assistance in ${city}, ${state}. AI-powered legal platform for ${city} residents.`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: city,
    addressRegion: state,
    addressCountry: 'IN',
  },
  areaServed: {
    '@type': 'City',
    name: city,
  },
  serviceType: ['Legal Consultation', 'Lawyer Finder', 'Legal Research'],
  availableLanguage: ['English', 'Hindi'],
});
