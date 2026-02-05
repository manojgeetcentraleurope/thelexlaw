import { createContext, useContext, ReactNode, useEffect, useState } from 'react';

interface AdConfig {
  publisherId: string;
  isEnabled: boolean;
  slots: {
    header: string;
    footer: string;
    sidebar: string;
    inArticle: string;
    blogTop: string;
    blogMiddle: string;
    blogBottom: string;
  };
}

interface AdContextType {
  config: AdConfig;
  isLoaded: boolean;
}

const defaultConfig: AdConfig = {
  publisherId: 'ca-pub-XXXXXXXXXXXXXXXX', // Replace with actual publisher ID
  isEnabled: true,
  slots: {
    header: 'HEADER_AD_SLOT',
    footer: 'FOOTER_AD_SLOT',
    sidebar: 'SIDEBAR_AD_SLOT',
    inArticle: 'IN_ARTICLE_AD_SLOT',
    blogTop: 'BLOG_TOP_AD_SLOT',
    blogMiddle: 'BLOG_MIDDLE_AD_SLOT',
    blogBottom: 'BLOG_BOTTOM_AD_SLOT',
  },
};

const AdContext = createContext<AdContextType>({
  config: defaultConfig,
  isLoaded: false,
});

export const useAdContext = () => useContext(AdContext);

interface AdProviderProps {
  children: ReactNode;
  customConfig?: Partial<AdConfig>;
}

export const AdProvider = ({ children, customConfig }: AdProviderProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const config = { ...defaultConfig, ...customConfig };

  useEffect(() => {
    // Check if AdSense script is loaded
    const checkAdSense = () => {
      if (typeof window !== 'undefined' && (window as any).adsbygoogle) {
        setIsLoaded(true);
      }
    };

    checkAdSense();
    
    // Re-check after a short delay for async loading
    const timer = setTimeout(checkAdSense, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AdContext.Provider value={{ config, isLoaded }}>
      {children}
    </AdContext.Provider>
  );
};

export { defaultConfig };
export type { AdConfig };
