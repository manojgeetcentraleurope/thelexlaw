import { useEffect, useRef } from 'react';

interface AdSenseProps {
  adSlot: string;
  adFormat?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical';
  fullWidth?: boolean;
  className?: string;
}

// Replace with your actual publisher ID after AdSense approval
const PUBLISHER_ID = 'ca-pub-XXXXXXXXXXXXXXXX';

export const AdSense = ({ 
  adSlot, 
  adFormat = 'auto', 
  fullWidth = true,
  className = '' 
}: AdSenseProps) => {
  const adRef = useRef<HTMLModElement>(null);
  const isLoaded = useRef(false);

  useEffect(() => {
    if (isLoaded.current) return;
    
    try {
      // Only push ads in production and if adsbygoogle is available
      if (typeof window !== 'undefined' && (window as any).adsbygoogle) {
        (window as any).adsbygoogle.push({});
        isLoaded.current = true;
      }
    } catch (error) {
      console.error('AdSense error:', error);
    }
  }, []);

  // In development, show a placeholder
  if (PUBLISHER_ID === 'ca-pub-XXXXXXXXXXXXXXXX') {
    return (
      <div 
        className={`bg-muted/50 border border-dashed border-muted-foreground/30 rounded-lg flex items-center justify-center text-muted-foreground text-sm ${className}`}
        style={{ minHeight: adFormat === 'horizontal' ? '90px' : adFormat === 'rectangle' ? '250px' : '100px' }}
      >
        <div className="text-center p-4">
          <p className="font-medium">Ad Space</p>
          <p className="text-xs opacity-70">Replace PUBLISHER_ID in AdSense.tsx</p>
        </div>
      </div>
    );
  }

  return (
    <ins
      ref={adRef}
      className={`adsbygoogle ${className}`}
      style={{ display: 'block' }}
      data-ad-client={PUBLISHER_ID}
      data-ad-slot={adSlot}
      data-ad-format={adFormat}
      data-full-width-responsive={fullWidth ? 'true' : 'false'}
    />
  );
};

// Pre-configured ad components for specific placements
export const HeaderAd = ({ className = '' }: { className?: string }) => (
  <div className={`w-full max-w-4xl mx-auto px-4 py-2 ${className}`}>
    <AdSense adSlot="HEADER_AD_SLOT" adFormat="horizontal" />
  </div>
);

export const FooterAd = ({ className = '' }: { className?: string }) => (
  <div className={`w-full max-w-4xl mx-auto px-4 py-4 ${className}`}>
    <AdSense adSlot="FOOTER_AD_SLOT" adFormat="horizontal" />
  </div>
);

export const SidebarAd = ({ className = '' }: { className?: string }) => (
  <div className={`${className}`}>
    <AdSense adSlot="SIDEBAR_AD_SLOT" adFormat="rectangle" />
  </div>
);

export const InArticleAd = ({ className = '' }: { className?: string }) => (
  <div className={`my-6 ${className}`}>
    <AdSense adSlot="IN_ARTICLE_AD_SLOT" adFormat="fluid" />
  </div>
);

export const ContentAd = ({ className = '' }: { className?: string }) => (
  <div className={`my-4 ${className}`}>
    <AdSense adSlot="CONTENT_AD_SLOT" adFormat="auto" />
  </div>
);
