import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  MapPin, Phone, Mail, Briefcase, BadgeCheck, Crown, 
  ArrowLeft, MessageCircle, Award, Scale
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { PageLayout } from '@/components/layout/PageLayout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { generateWhatsAppLink, logReferralEvent } from '@/lib/lawyerService';
import type { Lawyer } from '@/lib/lawyerService';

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

      return data as Lawyer;
    },
    enabled: !!id,
  });

  const handleContactClick = () => {
    if (lawyer) {
      logReferralEvent(lawyer.id, 'profile_contact_click', '', {
        needsReferral: false,
        legalArea: null,
        location: lawyer.city,
        isUrgent: false
      });
      window.open(generateWhatsAppLink(lawyer), '_blank');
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

      <div className="max-w-4xl mx-auto px-4 py-8">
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
              <div className="w-24 h-24 rounded-full bg-card border-4 border-background shadow-lg flex items-center justify-center overflow-hidden">
                {lawyer.profile_image ? (
                  <img 
                    src={lawyer.profile_image} 
                    alt={lawyer.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-primary">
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
                    <Badge className="bg-blue-500 text-white gap-1">
                      <BadgeCheck className="w-3 h-3" />
                      Verified
                    </Badge>
                  )}
                  {lawyer.is_premium && (
                    <Badge className="bg-amber-500 text-white gap-1">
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

                {lawyer.bar_council_id && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Bar Council ID: {lawyer.bar_council_id}
                  </p>
                )}
              </div>

              {/* CTA */}
              <Button 
                size="lg" 
                className="bg-secondary hover:bg-secondary/90 gap-2"
                onClick={handleContactClick}
              >
                <MessageCircle className="w-5 h-5" />
                Contact Now
              </Button>
            </div>
          </div>

          <CardContent className="p-6">
            {/* Specializations */}
            <div className="mb-6">
              <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-secondary" />
                Specializations
              </h2>
              <div className="flex flex-wrap gap-2">
                {lawyer.specializations.map((spec) => (
                  <Badge key={spec} variant="secondary" className="capitalize">
                    {spec}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Bio */}
            {lawyer.bio && (
              <div className="mb-6">
                <h2 className="font-semibold text-lg mb-3">About</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {lawyer.bio}
                </p>
              </div>
            )}

            {/* Contact Info */}
            <div className="border-t pt-6">
              <h2 className="font-semibold text-lg mb-4">Contact Information</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {lawyer.email && (
                  <a 
                    href={`mailto:${lawyer.email}`}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <Mail className="w-5 h-5 text-secondary" />
                    <span>{lawyer.email}</span>
                  </a>
                )}
                {lawyer.phone && (
                  <a 
                    href={`tel:${lawyer.phone}`}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <Phone className="w-5 h-5 text-secondary" />
                    <span>{lawyer.phone}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Consultation Fee */}
            {lawyer.consultation_fee > 0 && (
              <div className="mt-6 p-4 bg-primary/5 rounded-lg text-center">
                <p className="text-sm text-muted-foreground">Consultation Fee</p>
                <p className="text-2xl font-bold text-foreground">
                  ₹{lawyer.consultation_fee.toLocaleString('en-IN')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card className="mt-6 bg-gradient-to-r from-secondary/10 to-primary/10">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">Need Legal Assistance?</h3>
            <p className="text-muted-foreground mb-4">
              Connect with {lawyer.name} for expert legal guidance on your case.
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Button onClick={handleContactClick} className="bg-secondary hover:bg-secondary/90 gap-2">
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
      </div>
    </PageLayout>
  );
};

export default LawyerProfile;