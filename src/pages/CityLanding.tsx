import { useParams, Link, Navigate } from 'react-router-dom';
import { Scale, MapPin, Gavel, BookOpen, MessageSquare, ChevronRight } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { SEOHead, createLocalBusinessSchema } from '@/components/seo/SEOHead';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCityBySlug } from '@/data/cityData';
import { HeaderAd, FooterAd, InArticleAd } from '@/components/ads/SmartAd';

const CityLanding = () => {
  const { city } = useParams<{ city: string }>();
  const cityData = city ? getCityBySlug(city) : undefined;

  if (!cityData) {
    return <Navigate to="/404" replace />;
  }

  const localBusinessSchema = createLocalBusinessSchema(cityData.name, cityData.state);

  return (
    <PageLayout>
      <SEOHead
        title={`Best Lawyers in ${cityData.name} | Legal Services ${cityData.state}`}
        description={cityData.description}
        keywords={cityData.keywords}
        jsonLd={localBusinessSchema}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <HeaderAd className="mb-6" />

        {/* Hero Section */}
        <div className="bg-gradient-to-br from-primary/10 via-secondary/5 to-background rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-2 text-muted-foreground mb-4">
            <MapPin className="w-4 h-4" />
            <span>{cityData.state}, India</span>
          </div>
          
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
            Best Lawyers in <span className="text-secondary">{cityData.name}</span>
            {cityData.alternateNames && cityData.alternateNames.length > 0 && (
              <span className="text-xl text-muted-foreground ml-2">
                ({cityData.alternateNames.join(' / ')})
              </span>
            )}
          </h1>
          
          <p className="text-lg text-muted-foreground mb-6 max-w-3xl">
            {cityData.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-6">
            {cityData.legalSpecialties.map((specialty) => (
              <Badge key={specialty} variant="secondary" className="text-sm">
                {specialty}
              </Badge>
            ))}
          </div>

          <div className="flex flex-wrap gap-4">
            <Link to="/">
              <Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                <MessageSquare className="w-4 h-4 mr-2" />
                Ask AI Legal Assistant
              </Button>
            </Link>
            <Link to="/case-library">
              <Button variant="outline">
                <BookOpen className="w-4 h-4 mr-2" />
                Browse Case Library
              </Button>
            </Link>
          </div>
        </div>

        {/* High Court Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gavel className="w-5 h-5 text-secondary" />
              {cityData.highCourt}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              TheLexLaw India provides AI-powered legal research and preparation tools for cases 
              at the {cityData.highCourt}. Our platform helps lawyers and litigants in {cityData.name} 
              prepare stronger cases with instant access to IPC sections, CrPC procedures, 
              and relevant judgments.
            </p>
          </CardContent>
        </Card>

        <InArticleAd />

        {/* Features Grid */}
        <h2 className="font-serif text-2xl font-bold mb-6">
          Legal Services for {cityData.name} Residents
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link to="/">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader>
                <CardTitle className="text-lg group-hover:text-secondary transition-colors">
                  AI Legal Consultation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Get instant answers to legal queries about criminal, civil, family, 
                  and property matters in {cityData.name}.
                </p>
                <div className="flex items-center gap-1 text-secondary mt-4 text-sm">
                  Start Free <ChevronRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/ipc">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader>
                <CardTitle className="text-lg group-hover:text-secondary transition-colors">
                  IPC & CrPC Explorer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Explore Indian Penal Code sections and Criminal Procedure Code 
                  relevant to {cityData.highCourt} cases.
                </p>
                <div className="flex items-center gap-1 text-secondary mt-4 text-sm">
                  Explore <ChevronRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/bare-acts">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader>
                <CardTitle className="text-lg group-hover:text-secondary transition-colors">
                  Bare Acts Library
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Access the full text of Indian statutes for legal research 
                  and case preparation.
                </p>
                <div className="flex items-center gap-1 text-secondary mt-4 text-sm">
                  Browse <ChevronRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/templates">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader>
                <CardTitle className="text-lg group-hover:text-secondary transition-colors">
                  Legal Templates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Download ready-to-use legal documents, applications, and 
                  petition formats for {cityData.state} courts.
                </p>
                <div className="flex items-center gap-1 text-secondary mt-4 text-sm">
                  Download <ChevronRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/case-library">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader>
                <CardTitle className="text-lg group-hover:text-secondary transition-colors">
                  Practice Cases
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Practice with sample cases across {cityData.legalSpecialties.slice(0, 3).join(', ')} 
                  and more.
                </p>
                <div className="flex items-center gap-1 text-secondary mt-4 text-sm">
                  Practice <ChevronRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/judgments">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader>
                <CardTitle className="text-lg group-hover:text-secondary transition-colors">
                  Landmark Judgments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Study important judgments from Supreme Court and High Courts 
                  including {cityData.highCourt}.
                </p>
                <div className="flex items-center gap-1 text-secondary mt-4 text-sm">
                  Read <ChevronRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* SEO Content */}
        <div className="bg-muted/50 rounded-xl p-6 mb-8">
          <h2 className="font-serif text-xl font-bold mb-4">
            About Legal Services in {cityData.name}
          </h2>
          <div className="prose prose-sm text-muted-foreground max-w-none">
            <p>
              {cityData.name} is a major legal hub in {cityData.state}, home to the prestigious 
              {cityData.highCourt}. Whether you're looking for the best lawyer in {cityData.name} 
              for criminal defense, civil litigation, family disputes, or corporate matters, 
              TheLexLaw India's AI-powered platform can help you prepare.
            </p>
            <p className="mt-4">
              Our platform specializes in helping {cityData.name} residents understand their legal 
              rights, prepare case documents, and research relevant laws and precedents. From 
              IPC sections to constitutional provisions, access comprehensive legal information 
              tailored for {cityData.state} jurisdiction.
            </p>
            {cityData.alternateNames && cityData.alternateNames.length > 0 && (
              <p className="mt-4">
                <strong>Also known as:</strong> {cityData.alternateNames.join(', ')}. 
                Legal services available for all residents of {cityData.name} and surrounding areas.
              </p>
            )}
          </div>
        </div>

        <FooterAd />
      </div>
    </PageLayout>
  );
};

export default CityLanding;
