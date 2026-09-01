import { BadgeCheck, Crown, MapPin, Briefcase, Phone, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Lawyer } from '@/lib/lawyerService';
import { generateWhatsAppLink, formatLawyerName } from '@/lib/lawyerService';
import { Link } from 'react-router-dom';
import { RequestCallbackDialog } from './RequestCallbackDialog';

interface LawyerCardProps {
  lawyer: Lawyer;
  userQuery?: string;
  onContactClick?: () => void;
}

export const LawyerCard = ({ lawyer, userQuery, onContactClick }: LawyerCardProps) => {
  const whatsappLink = generateWhatsAppLink(lawyer, userQuery);

  const handleContactClick = () => {
    onContactClick?.();
    window.open(whatsappLink, '_blank');
  };

  return (
    <div className="w-full min-w-0 border border-border rounded-lg p-3 sm:p-4 bg-card hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 min-w-0">
        {/* Avatar/Image */}
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
          {lawyer.profile_image ? (
            <img 
              src={lawyer.profile_image} 
              alt={formatLawyerName(lawyer.name)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-lg font-semibold text-primary">
              {lawyer.name.charAt(0)}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-foreground break-words min-w-0">
              {formatLawyerName(lawyer.name)}
            </h4>
            {lawyer.is_verified && (
              <BadgeCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />
            )}
            {lawyer.is_premium && (
              <Crown className="w-4 h-4 text-amber-500 flex-shrink-0" />
            )}
          </div>

          {/* Specializations */}
          <div className="flex flex-wrap gap-1 mt-1">
            {lawyer.specializations.slice(0, 3).map((spec, i) => (
              <span 
                key={i}
                className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full capitalize"
              >
                {spec}
              </span>
            ))}
            {lawyer.specializations.length > 3 && (
              <span className="text-xs text-muted-foreground">
                +{lawyer.specializations.length - 3} more
              </span>
            )}
          </div>

          {/* Details */}
          <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {lawyer.city}, {lawyer.state}
            </span>
            <span className="flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              {lawyer.experience_years} years
            </span>
            {lawyer.consultation_fee > 0 && (
              <span className="font-medium text-foreground">
                ₹{lawyer.consultation_fee.toLocaleString('en-IN')}/consultation
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions — 1-click contact, profile is secondary */}
      <div className="flex flex-wrap gap-2 mt-3">
        <Button
          size="sm"
          className="flex-1 min-w-[120px] gap-1 bg-green-600 hover:bg-green-700 text-primary-foreground"
          onClick={handleContactClick}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </Button>
        {lawyer.phone && (
          <a href={`tel:${lawyer.phone}`} className="flex-1 min-w-[96px]" onClick={onContactClick}>
            <Button size="sm" variant="outline" className="w-full gap-1 border-primary/30 text-primary hover:bg-primary/5">
              <Phone className="w-3.5 h-3.5" />
              Call
            </Button>
          </a>
        )}
        <Link to={`/lawyer/${lawyer.id}`} className="flex-1 min-w-[80px]">
          <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-foreground">
            Profile
          </Button>
        </Link>
      </div>
      <div className="mt-2">
        <RequestCallbackDialog
          lawyer={lawyer}
          userQuery={userQuery}
          trigger={
            <Button size="sm" variant="secondary" className="w-full">
              Request callback
            </Button>
          }
        />
      </div>
    </div>
  );
};
