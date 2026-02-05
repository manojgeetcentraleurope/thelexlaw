import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Scale, MapPin, ChevronRight, MessageSquare, Users, FileText, BookOpen } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { legalHubCities } from '@/data/cityData';
import { HeaderAd, FooterAd, InArticleAd } from '@/components/ads/SmartAd';

const LawyersDirectory = () => {
  return (
    <PageLayout>
      <SEOHead
        title="Find Best Lawyers in India | City-wise Legal Directory"
        description="Find the best lawyers across major Indian cities including Delhi, Mumbai, Kolkata, Chennai, Prayagraj (Allahabad), and Bangalore. AI-powered legal assistance for all."
        keywords={[
          'best lawyer in India',
          'find lawyer near me',
          'advocate finder India',
          'best lawyer in Delhi',
          'best lawyer in Mumbai',
          'best lawyer in Prayagraj',
          'best lawyer in Allahabad',
          'lawyer directory India',
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <HeaderAd className="mb-6" />

        {/* Hero */}
        <div className="bg-gradient-to-br from-primary/10 via-secondary/5 to-background rounded-2xl p-8 mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
            Find Best <span className="text-secondary">Lawyers in India</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mb-6">
            Access AI-powered legal assistance across India's major legal hubs. 
            Get expert help for criminal, civil, family, property, and corporate matters.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link to="/">
              <Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                <MessageSquare className="w-4 h-4 mr-2" />
                Start AI Consultation
              </Button>
            </Link>
          </div>
        </div>

        {/* City Grid */}
        <h2 className="font-serif text-2xl font-bold mb-6">Major Legal Hubs</h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {legalHubCities.map((city, index) => (
            <Fragment key={city.slug}>
              <Link to={`/lawyers/${city.slug}`}>
                <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{city.state}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-secondary transition-colors" />
                    </div>
                    <CardTitle className="text-xl font-serif group-hover:text-secondary transition-colors">
                      {city.name}
                      {city.alternateNames && city.alternateNames.length > 0 && (
                        <span className="text-sm text-muted-foreground ml-2">
                          ({city.alternateNames[0]})
                        </span>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {city.highCourt}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {city.legalSpecialties.slice(0, 3).map((specialty) => (
                        <Badge key={specialty} variant="outline" className="text-xs">
                          {specialty}
                        </Badge>
                      ))}
                      {city.legalSpecialties.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{city.legalSpecialties.length - 3}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
              
              {index === 2 && (
                <div className="md:col-span-2 lg:col-span-3">
                  <InArticleAd />
                </div>
              )}
            </Fragment>
          ))}
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6 text-center">
              <MessageSquare className="w-10 h-10 mx-auto text-secondary mb-3" />
              <h3 className="font-semibold mb-2">AI Legal Assistant</h3>
              <p className="text-sm text-muted-foreground">
                Get instant answers to legal queries 24/7
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <BookOpen className="w-10 h-10 mx-auto text-secondary mb-3" />
              <h3 className="font-semibold mb-2">Legal Research</h3>
              <p className="text-sm text-muted-foreground">
                Access IPC, CrPC, and bare acts instantly
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <FileText className="w-10 h-10 mx-auto text-secondary mb-3" />
              <h3 className="font-semibold mb-2">Document Templates</h3>
              <p className="text-sm text-muted-foreground">
                Download ready-to-use legal formats
              </p>
            </CardContent>
          </Card>
        </div>

        {/* SEO Content */}
        <div className="bg-muted/50 rounded-xl p-6">
          <h2 className="font-serif text-xl font-bold mb-4">
            India's First AI-Powered Legal Practice Platform
          </h2>
          <div className="prose prose-sm text-muted-foreground max-w-none">
            <p>
              TheLexLaw India connects you with legal resources across all major Indian cities. 
              Whether you're in Delhi, Mumbai, Kolkata, Chennai, Prayagraj (Allahabad), or Bangalore, 
              our AI-powered platform helps you understand your legal rights and prepare for cases.
            </p>
            <p className="mt-4">
              Our platform covers all High Courts including Delhi High Court, Bombay High Court, 
              Calcutta High Court, Madras High Court, Allahabad High Court, and Karnataka High Court. 
              Access comprehensive legal information for criminal law, civil disputes, family matters, 
              property issues, and corporate law.
            </p>
          </div>
        </div>

        <FooterAd className="mt-8" />
      </div>
    </PageLayout>
  );
};

export default LawyersDirectory;
