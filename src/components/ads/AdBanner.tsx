import { AdSense } from './AdSense';

interface AdBannerProps {
  position: 'top' | 'bottom' | 'inline';
  className?: string;
}

export const AdBanner = ({ position, className = '' }: AdBannerProps) => {
  const getAdFormat = () => {
    switch (position) {
      case 'top':
      case 'bottom':
        return 'horizontal';
      case 'inline':
        return 'fluid';
      default:
        return 'auto';
    }
  };

  const getSlotId = () => {
    switch (position) {
      case 'top':
        return 'TOP_BANNER_SLOT';
      case 'bottom':
        return 'BOTTOM_BANNER_SLOT';
      case 'inline':
        return 'INLINE_BANNER_SLOT';
      default:
        return 'DEFAULT_SLOT';
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <AdSense 
        adSlot={getSlotId()} 
        adFormat={getAdFormat()}
      />
    </div>
  );
};
