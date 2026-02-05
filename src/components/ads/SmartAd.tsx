import { useEffect, useRef } from 'react';
import { useAdContext } from '@/contexts/AdContext';
import { cn } from '@/lib/utils';

type AdPlacement = 'header' | 'footer' | 'sidebar' | 'inArticle' | 'blogTop' | 'blogMiddle' | 'blogBottom';
type AdFormat = 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical';

interface SmartAdProps {
  placement: AdPlacement;
  className?: string;
  format?: AdFormat;
  fullWidth?: boolean;
}

const placementToFormat: Record<AdPlacement, AdFormat> = {
  header: 'horizontal',
  footer: 'horizontal',
  sidebar: 'rectangle',
  inArticle: 'fluid',
  blogTop: 'horizontal',
  blogMiddle: 'fluid',
  blogBottom: 'horizontal',
};

const placementToHeight: Record<AdPlacement, string> = {
  header: '90px',
  footer: '90px',
  sidebar: '250px',
  inArticle: '120px',
  blogTop: '90px',
  blogMiddle: '280px',
  blogBottom: '90px',
};

export const SmartAd = ({ 
  placement, 
  className = '', 
  format,
  fullWidth = true 
}: SmartAdProps) => {
  const { config, isLoaded } = useAdContext();
  const adRef = useRef<HTMLModElement>(null);
  const hasLoaded = useRef(false);

  const adFormat = format || placementToFormat[placement];
  const adSlot = config.slots[placement];

  useEffect(() => {
    if (hasLoaded.current || !isLoaded || !config.isEnabled) return;
    
    try {
      if (typeof window !== 'undefined' && (window as any).adsbygoogle) {
        (window as any).adsbygoogle.push({});
        hasLoaded.current = true;
      }
    } catch (error) {
      console.error('SmartAd error:', error);
    }
  }, [isLoaded, config.isEnabled]);

  // Show placeholder in development or when not configured
  if (config.publisherId === 'ca-pub-XXXXXXXXXXXXXXXX') {
    return (
      <div 
        className={cn(
          "bg-muted/30 border border-dashed border-muted-foreground/20 rounded-lg flex items-center justify-center text-muted-foreground text-xs",
          className
        )}
        style={{ minHeight: placementToHeight[placement] }}
      >
        <div className="text-center p-3">
          <p className="font-medium">Ad: {placement}</p>
          <p className="opacity-60 text-[10px]">Configure publisherId in AdContext</p>
        </div>
      </div>
    );
  }

  return (
    <ins
      ref={adRef}
      className={cn("adsbygoogle", className)}
      style={{ display: 'block' }}
      data-ad-client={config.publisherId}
      data-ad-slot={adSlot}
      data-ad-format={adFormat}
      data-full-width-responsive={fullWidth ? 'true' : 'false'}
    />
  );
};

// Pre-configured components for common placements
export const HeaderAd = ({ className = '' }: { className?: string }) => (
  <div className={cn("w-full max-w-4xl mx-auto px-4 py-2", className)}>
    <SmartAd placement="header" />
  </div>
);

export const FooterAd = ({ className = '' }: { className?: string }) => (
  <div className={cn("w-full max-w-4xl mx-auto px-4 py-4", className)}>
    <SmartAd placement="footer" />
  </div>
);

export const SidebarAd = ({ className = '' }: { className?: string }) => (
  <div className={className}>
    <SmartAd placement="sidebar" />
  </div>
);

export const InArticleAd = ({ className = '' }: { className?: string }) => (
  <div className={cn("my-6", className)}>
    <SmartAd placement="inArticle" />
  </div>
);

// Blog-specific ads
export const BlogTopAd = ({ className = '' }: { className?: string }) => (
  <div className={cn("mb-6", className)}>
    <SmartAd placement="blogTop" />
  </div>
);

export const BlogMiddleAd = ({ className = '' }: { className?: string }) => (
  <div className={cn("my-8", className)}>
    <SmartAd placement="blogMiddle" />
  </div>
);

export const BlogBottomAd = ({ className = '' }: { className?: string }) => (
  <div className={cn("mt-8", className)}>
    <SmartAd placement="blogBottom" />
  </div>
);
