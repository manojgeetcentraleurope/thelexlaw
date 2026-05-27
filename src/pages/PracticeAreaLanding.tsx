import { useEffect, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { MapPin, Scale, CheckCircle2, BookOpen, MessageSquare, Phone, ChevronRight, ShieldCheck } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { LawyerCard } from '@/components/LawyerCard';
import { supabase } from '@/integrations/supabase/client';
import type { Lawyer } from '@/lib/lawyerService';
import { parsePracticeSlug } from '@/data/practiceAreas';
import { HeaderAd, InArticleAd, FooterAd } from '@/components/ads/SmartAd';

const PracticeAreaLanding = () => {
  const { slug } = useParams<{ slug: string }>();
  const parsed = slug ? parsePracticeSlug(slug) : null;
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!parsed) return;
    const load = async () => {
      setLoading(true);
      let q = supabase
        .from('lawyers')
        .select('*')
        .eq('is_verified', true)
        .eq('is_active', true)
        .contains('specializations', [parsed.area.specialization]);

      if (!parsed.isNational) {
        q = q.or(`city.ilike.%${parsed.locationName}%,state.ilike.%${parsed.locationName}%`);
      }

      const { data } = await q
        .order('priority_order', { ascending: false })
        .order('is_premium', { ascending: false })
        .order('experience_years', { ascending: false })
        .limit(9);

      setLawyers((data || []) as Lawyer[]);
      setLoading(false);
    };
    load();
  }, [parsed?.area.slug, parsed?.locationSlug]);

  if (!parsed) {
    return <Navigate to="/404" replace />;
  }

  const { area, locationName, isNational } = parsed;
  const locDisplay = isNational ? 'India' : locationName;
  const title = `${area.h1Prefix} in ${locDisplay} | Top Rated 2026 | TheLexLaw`;
  const description = `${area.intro(locDisplay).slice(0, 155)}`.replace(/\s+\S*$/, '...');

  // JSON-LD: FAQPage + Service
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LegalService',
        name: `${area.label} in ${locDisplay}`,
        description: area.intro(locDisplay),
        areaServed: { '@type': isNational ? 'Country' : 'City', name: locDisplay },
        serviceType: area.label,
        provider: { '@type': 'Organization', name: 'TheLexLaw India' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: area.faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a(locDisplay) },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://thelexlaw.lovable.app/' },
          { '@type': 'ListItem', position: 2, name: 'Lawyers', item: 'https://thelexlaw.lovable.app/lawyers' },
          { '@type': 'ListItem', position: 3, name: `${area.label} in ${locDisplay}` },
        ],
      },
    ],
  };

  const chatPrompt = encodeURIComponent(
    `I need a ${area.label.toLowerCase()} in ${locDisplay}. Please help me understand my options.`
  );

  return (
    <PageLayout>
      <SEOHead
        title={title}
        description={description}
        keywords={area.keywords(locDisplay)}
        jsonLd={jsonLd}
      />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <HeaderAd className="mb-6" />

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/lawyers" className="hover:text-foreground">Lawyers</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground">{area.label} in {locDisplay}</span>
        </nav>

        {/* Hero */}
        <div className="bg-gradient-to-br from-primary/10 via-secondary/5 to-background rounded-2xl p-6 md:p-10 mb-8 border border-border">
          {!isNational && (
            <div className="flex items-center gap-2 text-muted-foreground mb-3 text-sm">
              <MapPin className="w-4 h-4" />
              <span>{locDisplay}, India</span>
            </div>
          )}

          <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            {area.h1Prefix} in{' '}
            <span className="text-secondary">{locDisplay}</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground mb-6 max-w-3xl leading-relaxed">
            {area.intro(locDisplay)}
          </p>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="gap-2">
              <Link to={`/chat?prompt=${chatPrompt}`}>
                <MessageSquare className="w-4 h-4" />
                Ask AI About Your Case
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="gap-2">
              <a href="#lawyers">
                <Scale className="w-4 h-4" />
                See Verified Lawyers
              </a>
            </Button>
          </div>

          <div className="flex items-center gap-4 mt-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span>Verified Bar Council IDs</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span>Free first consultation</span>
            </div>
          </div>
        </div>

        {/* Lawyers list */}
        <section id="lawyers" className="mb-12 scroll-mt-20">
          <h2 className="font-serif text-2xl md:text-3xl font-bold mb-2">
            Verified {area.label}s {isNational ? 'across India' : `in ${locDisplay}`}
          </h2>
          <p className="text-muted-foreground mb-6">
            Hand-picked, Bar Council verified. Premium listings appear first.
          </p>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-32 bg-muted/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : lawyers.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">
                We're onboarding more {area.label.toLowerCase()}s {isNational ? '' : `in ${locDisplay}`}. In the meantime, ask our AI assistant — it can guide you on procedure, cost and next steps.
              </p>
              <Button asChild>
                <Link to={`/chat?prompt=${chatPrompt}`}>Ask AI Assistant</Link>
              </Button>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {lawyers.map(l => (
                <LawyerCard key={l.id} lawyer={l} userQuery={`${area.label} matter in ${locDisplay}`} />
              ))}
            </div>
          )}
        </section>

        <InArticleAd />

        {/* When you need this lawyer */}
        <section className="my-12">
          <h2 className="font-serif text-2xl md:text-3xl font-bold mb-6">
            When you need a {area.label.toLowerCase()}
          </h2>
          <div className="grid md:grid-cols-2 gap-3">
            {area.whenYouNeed.map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-4 bg-card border border-border rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                <span className="text-sm md:text-base">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Relevant laws */}
        <section className="my-12">
          <h2 className="font-serif text-2xl md:text-3xl font-bold mb-6">
            Applicable laws
          </h2>
          <div className="space-y-3">
            {area.relevantLaws.map((law, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-secondary" />
                    {law.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{law.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="my-12">
          <h2 className="font-serif text-2xl md:text-3xl font-bold mb-6">
            Frequently asked questions
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {area.faqs.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-left text-base md:text-lg font-medium">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {faq.a(locDisplay)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* CTA */}
        <section className="my-12 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-2xl p-8 md:p-10 text-center">
          <h2 className="font-serif text-2xl md:text-3xl font-bold mb-3">
            Talk to a {area.label} today
          </h2>
          <p className="text-primary-foreground/90 mb-6 max-w-2xl mx-auto">
            Free first consultation. Verified lawyers. No spam.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button asChild size="lg" variant="secondary" className="gap-2">
              <Link to={`/chat?prompt=${chatPrompt}`}>
                <MessageSquare className="w-4 h-4" />
                Chat with AI Assistant
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="gap-2 bg-transparent text-primary-foreground border-primary-foreground hover:bg-primary-foreground hover:text-primary">
              <a href="#lawyers">
                <Phone className="w-4 h-4" />
                Contact a Lawyer
              </a>
            </Button>
          </div>
        </section>

        <FooterAd className="mt-8" />
      </div>
    </PageLayout>
  );
};

export default PracticeAreaLanding;
