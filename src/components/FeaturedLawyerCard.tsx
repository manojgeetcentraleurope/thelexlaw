import { BadgeCheck, Crown, MapPin, Briefcase, Phone, Star, MessageCircle, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Lawyer } from '@/lib/lawyerService';
import { generateWhatsAppLink, formatLawyerName } from '@/lib/lawyerService';
import { Link } from 'react-router-dom';
import { RequestCallbackDialog } from './RequestCallbackDialog';

interface FeaturedLawyerCardProps {
  lawyer: Lawyer;
  userQuery?: string;
  onContactClick?: () => void;
}

export const FeaturedLawyerCard = ({ lawyer, userQuery, onContactClick }: FeaturedLawyerCardProps) => {
  const whatsappLink = generateWhatsAppLink(lawyer, userQuery);

  const handleWhatsAppClick = () => {
    onContactClick?.();
    window.open(whatsappLink, '_blank');
  };

  return (
    <Card className="relative w-full min-w-0 overflow-hidden border-2 border-amber-400/60 bg-gradient-to-br from-amber-50/80 to-card shadow-lg">
      {/* Top badge */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-1.5 flex items-center justify-center gap-1.5">
        <Star className="w-3.5 h-3.5 text-white fill-white" />
        <span className="text-xs font-bold text-white tracking-wide uppercase">Top Rated Specialist</span>
        <Star className="w-3.5 h-3.5 text-white fill-white" />
      </div>

      <div className="p-4 sm:p-5 min-w-0">
        {/* Profile header */}
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          <div className="flex-shrink-0 w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden ring-2 ring-amber-400/50 ring-offset-2 ring-offset-card">
            {lawyer.profile_image ? (
              <img src={lawyer.profile_image} alt={formatLawyerName(lawyer.name)} className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl font-bold text-primary">{lawyer.name.charAt(0)}</span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-base sm:text-lg text-foreground break-words min-w-0">{formatLawyerName(lawyer.name)}</h4>
              {lawyer.is_verified && <BadgeCheck className="w-5 h-5 text-blue-500" />}
              <Crown className="w-5 h-5 text-amber-500" />
            </div>

            {/* Specializations */}
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {lawyer.specializations.slice(0, 3).map((spec, i) => (
                <span key={i} className="text-xs px-2.5 py-1 bg-primary/10 text-primary rounded-full capitalize font-medium">
                  {spec}
                </span>
              ))}
            </div>

            {/* Details row */}
            <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {lawyer.city}, {lawyer.state}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5" />
                {lawyer.experience_years} yrs exp
              </span>
            </div>
          </div>
        </div>

        {/* Bio snippet */}
        {lawyer.bio && (
          <p className="mt-3 text-sm text-muted-foreground line-clamp-2 italic border-l-2 border-amber-400/50 pl-3">
            "{lawyer.bio}"
          </p>
        )}

        {/* Fee & response info */}
        <div className="mt-4 flex items-center gap-4 flex-wrap text-sm">
          {lawyer.consultation_fee > 0 && (
            <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg font-medium border border-green-200">
              ₹{lawyer.consultation_fee.toLocaleString('en-IN')} consultation
            </div>
          )}
          <div className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            <span>Responds quickly</span>
          </div>
        </div>

        {/* CTA buttons — 1-click contact, profile secondary */}
        <div className="flex flex-wrap gap-2 mt-4">
          <Button
            className="flex-1 min-w-[140px] gap-1.5 bg-green-600 hover:bg-green-700 text-white shadow-md"
            onClick={handleWhatsAppClick}
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Now
          </Button>
          {lawyer.phone && (
            <a href={`tel:${lawyer.phone}`} className="flex-1 min-w-[120px]" onClick={onContactClick}>
              <Button variant="outline" className="w-full gap-1.5 border-amber-300 hover:bg-amber-50">
                <Phone className="w-4 h-4" />
                Call
              </Button>
            </a>
          )}
        </div>
        <div className="mt-2">
          <RequestCallbackDialog
            lawyer={lawyer}
            userQuery={userQuery}
            trigger={
              <Button variant="secondary" className="w-full gap-1.5">
                <Calendar className="w-4 h-4" />
                Request a callback
              </Button>
            }
          />
        </div>
        <Link to={`/lawyer/${lawyer.id}`} className="block mt-2">
          <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-foreground text-xs">
            View Full Profile →
          </Button>
        </Link>
      </div>
    </Card>
  );
};
