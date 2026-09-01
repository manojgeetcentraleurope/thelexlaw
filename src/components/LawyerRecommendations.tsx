import { Scale, Users, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LawyerCard } from './LawyerCard';
import { FeaturedLawyerCard } from './FeaturedLawyerCard';
import type { Lawyer, MatchTier } from '@/lib/lawyerService';
import { getDefaultWhatsAppLink, getMatchTierLabel, logReferralEvent } from '@/lib/lawyerService';
import type { QueryAnalysis } from '@/lib/queryAnalysis';
import { logKpiEvent } from '@/lib/kpi';

interface LawyerRecommendationsProps {
  lawyers: Lawyer[];
  userQuery: string;
  analysis: QueryAnalysis;
  tier?: MatchTier;
}

export const LawyerRecommendations = ({
  lawyers,
  userQuery,
  analysis,
  tier,
}: LawyerRecommendationsProps) => {
  const hasPremiumLawyer = lawyers.some(l => l.is_premium);
  const tierLabel = tier ? getMatchTierLabel(tier, analysis) : null;

  const handleContactClick = (lawyer: Lawyer) => {
    logReferralEvent(lawyer.id, 'whatsapp_click', userQuery, analysis);
    logKpiEvent('lawyer_card_click', {
      lawyerId: lawyer.id,
      legalArea: analysis.legalArea,
      location: analysis.location,
    });
  };

  // Show lawyer cards if we have premium lawyers or verified matches
  if (lawyers.length > 0 && (hasPremiumLawyer || lawyers.some(l => l.is_verified))) {
    const premiumLawyers = lawyers.filter(l => l.is_premium);
    const otherLawyers = lawyers.filter(l => !l.is_premium);

    return (
      <div className="mt-4 pt-4 border-t border-border min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <Scale className="w-4 h-4 text-primary" />
          <h4 className="font-semibold text-foreground">
            {premiumLawyers.length > 0 ? '💼 Recommended Specialist' : 'Expert Lawyers for Your Case'}
          </h4>
        </div>

        {tierLabel && (
          <div className="flex items-start gap-2 mb-3 px-3 py-2 rounded-md bg-muted/60 border border-border/60">
            <Info className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">{tierLabel}</p>
          </div>
        )}
        
        {/* Featured cards for premium lawyers */}
        {premiumLawyers.length > 0 && (
          <div className="space-y-3 mb-3">
            {premiumLawyers.map((lawyer) => (
              <FeaturedLawyerCard
                key={lawyer.id}
                lawyer={lawyer}
                userQuery={userQuery}
                onContactClick={() => handleContactClick(lawyer)}
              />
            ))}
          </div>
        )}

        {/* Other lawyers in smaller cards */}
        {otherLawyers.length > 0 && (
          <>
            {premiumLawyers.length > 0 && (
              <p className="text-xs text-muted-foreground mb-2 mt-4">Other lawyers in your area:</p>
            )}
            <div className="space-y-2">
              {otherLawyers.map((lawyer) => (
                <LawyerCard 
                  key={lawyer.id} 
                  lawyer={lawyer} 
                  userQuery={userQuery}
                  onContactClick={() => handleContactClick(lawyer)}
                />
              ))}
            </div>
          </>
        )}

        <div className="mt-3 text-center">
          <Link to="/lawyers">
            <Button variant="link" size="sm" className="text-muted-foreground">
              <Users className="w-3 h-3 mr-1" />
              Browse All Lawyers
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Generic referral if no matches but legal context detected
  if (analysis.legalArea || analysis.needsReferral) {
    return (
      <div className="mt-4 pt-4 border-t border-border min-w-0">
        <div className="bg-primary/5 rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-3">
            Need personalized legal advice from an expert advocate?
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/lawyers">
              <Button variant="outline" size="sm">
                <Users className="w-3 h-3 mr-1" />
                Browse Lawyers
              </Button>
            </Link>
            <a href={getDefaultWhatsAppLink()} target="_blank" rel="noopener noreferrer">
              <Button size="sm" className="bg-[#25D366] hover:bg-[#128C7E] text-white">
                Contact via WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
