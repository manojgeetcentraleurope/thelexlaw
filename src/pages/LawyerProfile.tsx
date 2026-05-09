import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  MapPin, Phone, Mail, Briefcase, BadgeCheck, Crown, 
  ArrowLeft, MessageCircle, Award, Scale, Globe, Languages,
  Building2, GraduationCap, Clock
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { PageLayout } from '@/components/layout/PageLayout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { generateWhatsAppLink, logReferralEvent } from '@/lib/lawyerService';
import type { Lawyer } from '@/lib/lawyerService';
import { HeaderAd, FooterAd } from '@/components/ads/SmartAd';

interface ExtendedLawyer extends Lawyer {
  state_bar_council?: string;
  practice_areas?: string;
  court_levels?: string[];
  languages?: string[];
  office_address?: string;
  contact_clicks?: number;
}

const LawyerProfile = () => {
  const { id } = useParams<{ id: string }>();

  const { data: lawyer, isLoading, error } = useQuery({
    queryKey: ['lawyer', id],
    queryFn: async () => {
      if (!id) throw new Error('No lawyer ID provided');
      
      const { data, error } = await supabase
        .from('lawyers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      // Increment profile views
      await supabase
        .from('lawyers')
        .update({ profile_views: (data.profile_views || 0) + 1 })
        .eq('id', id);

      return data as ExtendedLawyer;
    },
    enabled: !!id,
  });

  // Fetch related lawyers (same specialization, same city)
  const { data: relatedLawyers } = useQuery({
    queryKey: ['related-lawyers', lawyer?.id, lawyer?.specializations, lawyer?.city],
    queryFn: async () => {
      if (!lawyer) return [];
      
      const { data } = await supabase
        .from('lawyers')
        .select('*')
        .eq('is_active', true)
        .eq('is_verified', true)
        .neq('id', lawyer.id)
        .or(`city.eq.${lawyer.city},specializations.ov.{${lawyer.specializations.join(',')}}`)
        .order('is_premium', { ascending: false })
        .limit(3);

      return (data || []) as Lawyer[];
    },
    enabled: !!lawyer,
  });

  const handleContactClick = async () => {
    if (lawyer) {
      // Log analytics
      await logReferralEvent(lawyer.id, 'profile_contact_click', '', {
        needsReferral: false,
        legalArea: lawyer.specializations[0] || null,
        location: lawyer.city,
        isUrgent: false
      });

      // Increment contact clicks
      await supabase
        .from('lawyers')
        .update({ contact_clicks: (lawyer.contact_clicks || 0) + 1 })
        .eq('id', lawyer.id);

      window.open(generateWhatsAppLink(lawyer), '_blank');
    }
  };

  const handleCallClick = async () => {
    if (lawyer?.phone) {
      await logReferralEvent(lawyer.id, 'profile_call_click', '', {
        needsReferral: false,
        legalArea: null,
        location: lawyer.city,
        isUrgent: false
      });
      window.location.href = `tel:${lawyer.phone}`;
    }
  };

  const handleEmailClick = async () => {
    if (lawyer?.email) {
      await logReferralEvent(lawyer.id, 'profile_email_click', '', {
        needsReferral: false,
        legalArea: null,
        location: lawyer.city,
        isUrgent: false
      });
      window.location.href = `mailto:${lawyer.email}`;
    }
  };

  if (isLoading) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Skeleton className="h-64 w-full rounded-xl" />
          <div className="mt-6 space-y-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </PageLayout>
    );
  }

  if (error || !lawyer) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <Scale className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Lawyer Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The lawyer profile you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/lawyers">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Directory
            </Button>
          </Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <SEOHead
        title={`${lawyer.name} - ${lawyer.specializations.join(', ')} Lawyer in ${lawyer.city}`}
        description={lawyer.bio || `${lawyer.name} is a ${lawyer.experience_years}+ years experienced lawyer in ${lawyer.city}, ${lawyer.state} specializing in ${lawyer.specializations.join(', ')}.`}
        keywords={[
          lawyer.name,
          `lawyer in ${lawyer.city}`,
          `advocate in ${lawyer.city}`,
          ...lawyer.specializations.map(s => `${s} lawyer ${lawyer.city}`)
        ]}
      />

      {/* Schema.org JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Attorney",
        "name": lawyer.name,
        "description": lawyer.bio || `${lawyer.specializations.join(', ')} lawyer in ${lawyer.city}`,
        "address": {
          "@type": "PostalAddress",
          "addressLocality": lawyer.city,
          "addressRegion": lawyer.state,
          "addressCountry": "IN",
          ...(lawyer.office_address && { "streetAddress": lawyer.office_address })
        },
        ...(lawyer.email && { "email": lawyer.email }),
        ...(lawyer.phone && { "telephone": lawyer.phone }),
        "knowsAbout": lawyer.specializations,
        ...(lawyer.consultation_fee > 0 && {
          "priceRange": `₹${lawyer.consultation_fee}`
        }),
        "areaServed": { "@type": "City", "name": lawyer.city },
        "url": `${window.location.origin}/lawyer/${lawyer.id}`
      }) }} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <HeaderAd className="mb-6" />

        {/* Back Button */}
        <Link to="/lawyers" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Link>

        {/* Profile Header */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Avatar */}
              <div className="w-28 h-28 rounded-full bg-card border-4 border-background shadow-lg flex items-center justify-center overflow-hidden">
                {lawyer.profile_image ? (
                  <img 
                    src={lawyer.profile_image} 
                    alt={lawyer.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl font-bold text-primary">
                    {lawyer.name.charAt(0)}
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-serif font-bold text-foreground">
                    {lawyer.name}
                  </h1>
                  {lawyer.is_verified && (
                    <Badge className="bg-blue-600 text-white hover:bg-blue-600 gap-1">
                      <BadgeCheck className="w-3 h-3" />
                      Verified
                    </Badge>
                  )}
                  {lawyer.is_premium && (
                    <Badge className="bg-amber-500 text-slate-900 hover:bg-amber-500 gap-1 font-semibold">
                      <Crown className="w-3 h-3" />
                      Premium
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-4 mt-2 text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {lawyer.city}, {lawyer.state}
                  </span>
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-4 h-4" />
                    {lawyer.experience_years} years experience
                  </span>
                </div>

                {lawyer.is_verified && lawyer.bar_council_id && (
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    Bar Council ID: {lawyer.bar_council_id}
                    {lawyer.state_bar_council && ` (${lawyer.state_bar_council})`}
                  </p>
                )}
              </div>

              {/* CTA */}
              <div className="flex flex-col gap-2 w-full md:w-auto">
                <Button 
                  size="lg" 
                  className="bg-[#25D366] hover:bg-[#128C7E] gap-2 text-white"
                  onClick={handleContactClick}
                >
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp
                </Button>
                {lawyer.phone && (
                  <Button 
                    size="lg" 
                    variant="outline"
                    className="gap-2 text-foreground border-input hover:bg-muted"
                    onClick={handleCallClick}
                  >
                    <Phone className="w-5 h-5" />
                    Call Now
                  </Button>
                )}
              </div>
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
            {/* Specializations */}
            <div>
              <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-secondary" />
                Specializations
              </h2>
              <div className="flex flex-wrap gap-2">
                {lawyer.specializations.map((spec) => (
                  <Badge key={spec} variant="secondary" className="capitalize text-slate-900 font-semibold">
                    {spec}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Court Levels */}
            {lawyer.court_levels && lawyer.court_levels.length > 0 && (
              <div>
                <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-secondary" />
                  Court Practice
                </h2>
                <div className="flex flex-wrap gap-2">
                  {lawyer.court_levels.map((court) => (
                    <Badge key={court} variant="outline">
                      {court}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Languages */}
            {lawyer.languages && lawyer.languages.length > 0 && (
              <div>
                <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Languages className="w-5 h-5 text-secondary" />
                  Languages Spoken
                </h2>
                <div className="flex flex-wrap gap-2">
                  {lawyer.languages.map((lang) => (
                    <Badge key={lang} variant="outline">
                      {lang}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Bio */}
            {lawyer.bio && (
              <div>
                <h2 className="font-semibold text-lg mb-3">About</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {lawyer.bio}
                </p>
              </div>
            )}

            {/* Practice Areas */}
            {lawyer.practice_areas && (
              <div>
                <h2 className="font-semibold text-lg mb-3">Practice Areas</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {lawyer.practice_areas}
                </p>
              </div>
            )}

            {/* Office Address */}
            {lawyer.office_address && (
              <div>
                <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-secondary" />
                  Office Address
                </h2>
                <p className="text-muted-foreground">
                  {lawyer.office_address}
                </p>
              </div>
            )}

            {/* Contact Info */}
            <div className="border-t pt-6">
              <h2 className="font-semibold text-lg mb-4">Contact Information</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {lawyer.email && (
                  <button 
                    onClick={handleEmailClick}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
                  >
                    <Mail className="w-5 h-5 text-secondary" />
                    <span>{lawyer.email}</span>
                  </button>
                )}
                {lawyer.phone && (
                  <button 
                    onClick={handleCallClick}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
                  >
                    <Phone className="w-5 h-5 text-secondary" />
                    <span>{lawyer.phone}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Consultation Fee */}
            {lawyer.consultation_fee > 0 && (
              <div className="p-4 bg-primary/5 rounded-lg text-center">
                <p className="text-sm text-muted-foreground">Consultation Fee</p>
                <p className="text-2xl font-bold text-foreground">
                  ₹{lawyer.consultation_fee.toLocaleString('en-IN')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Related Lawyers */}
        {relatedLawyers && relatedLawyers.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-secondary" />
                Similar Lawyers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {relatedLawyers.map((related) => (
                  <Link key={related.id} to={`/lawyer/${related.id}`}>
                    <Card className="hover:shadow-md transition-shadow h-full">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                            {related.profile_image ? (
                              <img src={related.profile_image} alt={related.name} className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                              <span className="font-semibold text-secondary">{related.name.charAt(0)}</span>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{related.name}</p>
                            <p className="text-xs text-muted-foreground">{related.city}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {related.specializations.slice(0, 2).map((spec) => (
                            <Badge key={spec} variant="outline" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* CTA Section */}
        <Card className="mt-6 bg-gradient-to-r from-secondary/10 to-primary/10">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">Need Legal Assistance?</h3>
            <p className="text-muted-foreground mb-4">
              Connect with {lawyer.name} for expert legal guidance on your case.
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Button onClick={handleContactClick} className="bg-[#25D366] hover:bg-[#128C7E] gap-2 text-white">
                <MessageCircle className="w-4 h-4" />
                WhatsApp Consultation
              </Button>
              <Link to="/">
                <Button variant="outline" className="gap-2">
                  <Scale className="w-4 h-4" />
                  Try AI Legal Assistant
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <FooterAd className="mt-8" />
      </div>
    </PageLayout>
  );
};

export default LawyerProfile;
