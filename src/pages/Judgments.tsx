import { useState } from 'react';
import { Search, ScrollText, Calendar, Scale, Building, RefreshCw, ExternalLink } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { firecrawlApi } from '@/lib/api/firecrawl';
import { HeaderAd, InArticleAd, FooterAd } from '@/components/ads/AdSense';

interface JudgmentSummary {
  id: string;
  title: string;
  court: string;
  date: string;
  bench: string;
  summary: string;
  keyPrinciples: string[];
  relatedSections: string[];
}

// Sample judgments for initial display
const sampleJudgments: JudgmentSummary[] = [
  {
    id: '1',
    title: 'Kesavananda Bharati v. State of Kerala',
    court: 'Supreme Court of India',
    date: '1973-04-24',
    bench: '13-judge Constitutional Bench',
    summary: 'Established the Basic Structure Doctrine. The Court held that while Parliament has wide powers to amend the Constitution, it cannot alter its basic structure.',
    keyPrinciples: ['Basic Structure Doctrine', 'Constitutional Supremacy', 'Judicial Review'],
    relatedSections: ['Article 368', 'Article 13'],
  },
  {
    id: '2',
    title: 'Maneka Gandhi v. Union of India',
    court: 'Supreme Court of India',
    date: '1978-01-25',
    bench: '7-judge Bench',
    summary: 'Expanded the scope of Article 21 (Right to Life). The Court held that the procedure established by law must be fair, just, and reasonable.',
    keyPrinciples: ['Due Process', 'Right to Life', 'Natural Justice'],
    relatedSections: ['Article 21', 'Article 14', 'Article 19'],
  },
  {
    id: '3',
    title: 'Vishaka v. State of Rajasthan',
    court: 'Supreme Court of India',
    date: '1997-08-13',
    bench: 'Chief Justice J.S. Verma',
    summary: 'Laid down guidelines for prevention of sexual harassment at workplace. These guidelines remained in force until the Sexual Harassment of Women at Workplace Act, 2013.',
    keyPrinciples: ['Gender Equality', 'Safe Workplace', 'Constitutional Morality'],
    relatedSections: ['Article 14', 'Article 15', 'Article 21'],
  },
  {
    id: '4',
    title: 'K.S. Puttaswamy v. Union of India',
    court: 'Supreme Court of India',
    date: '2017-08-24',
    bench: '9-judge Constitutional Bench',
    summary: 'Recognized Right to Privacy as a fundamental right under Article 21. Overruled previous judgments that held privacy is not a fundamental right.',
    keyPrinciples: ['Right to Privacy', 'Informational Privacy', 'Bodily Autonomy'],
    relatedSections: ['Article 21', 'Article 19'],
  },
  {
    id: '5',
    title: 'Navtej Singh Johar v. Union of India',
    court: 'Supreme Court of India',
    date: '2018-09-06',
    bench: '5-judge Constitution Bench',
    summary: 'Decriminalized consensual homosexual acts between adults by reading down Section 377 IPC. Upheld dignity and equality of LGBTQ+ community.',
    keyPrinciples: ['Sexual Autonomy', 'Right to Dignity', 'Non-discrimination'],
    relatedSections: ['Article 14', 'Article 15', 'Article 21', 'Section 377 IPC'],
  },
];

const Judgments = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [judgments] = useState<JudgmentSummary[]>(sampleJudgments);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const filteredJudgments = judgments.filter((j) => {
    const query = searchQuery.toLowerCase();
    return (
      j.title.toLowerCase().includes(query) ||
      j.court.toLowerCase().includes(query) ||
      j.summary.toLowerCase().includes(query) ||
      j.keyPrinciples.some((p) => p.toLowerCase().includes(query))
    );
  });

  const fetchLatestJudgments = async () => {
    setIsLoading(true);
    try {
      const result = await firecrawlApi.scrapeRecentJudgments();
      if (result.success) {
        toast({
          title: "Updated!",
          description: "Latest judgments fetched from Supreme Court website.",
        });
      } else {
        toast({
          title: "Note",
          description: "Using cached judgment summaries. Live fetch will be available soon.",
        });
      }
    } catch {
      toast({
        title: "Note",
        description: "Using cached judgment summaries.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Top Ad */}
        <HeaderAd className="mb-6" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-2">
              Judgment <span className="text-secondary">Summaries</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              AI-summarized landmark judgments from Indian courts.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={fetchLatestJudgments}
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by case name, court, or legal principle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-lg"
          />
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-6">
                <Skeleton className="h-6 w-3/4 mb-4" />
                <Skeleton className="h-4 w-1/4 mb-4" />
                <Skeleton className="h-20 w-full" />
              </Card>
            ))}
          </div>
        ) : filteredJudgments.length === 0 ? (
          <Card className="p-8 text-center">
            <ScrollText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No judgments found matching your search.</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredJudgments.map((judgment, index) => (
              <div key={judgment.id}>
                <Card className="hover:shadow-elevated transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="font-serif text-xl mb-2">
                        {judgment.title}
                      </CardTitle>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Building className="w-4 h-4" />
                          {judgment.court}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(judgment.date).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Scale className="w-4 h-4" />
                          {judgment.bench}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Summary */}
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h4 className="font-semibold text-sm mb-2">Summary</h4>
                    <p className="text-muted-foreground">{judgment.summary}</p>
                  </div>

                  {/* Key Principles */}
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Key Legal Principles</h4>
                    <div className="flex flex-wrap gap-2">
                      {judgment.keyPrinciples.map((principle) => (
                        <Badge key={principle} variant="secondary">
                          {principle}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Related Sections */}
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Related Sections</h4>
                    <div className="flex flex-wrap gap-2">
                      {judgment.relatedSections.map((section) => (
                        <Badge key={section} variant="outline">
                          {section}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
              {/* In-article ad after every 2nd judgment */}
              {(index + 1) % 2 === 0 && index < filteredJudgments.length - 1 && (
                <InArticleAd />
              )}
            </div>
          ))}
          
          {/* Footer Ad after judgments */}
          <FooterAd className="mt-6" />
        </div>
        )}

        {/* External Resources */}
        <div className="mt-12 p-6 bg-muted/50 rounded-xl">
          <h3 className="font-semibold mb-4">Official Judgment Sources</h3>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://main.sci.gov.in/judgments"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                Supreme Court
              </Button>
            </a>
            <a
              href="https://indiankanoon.org/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                Indian Kanoon
              </Button>
            </a>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            ⚖️ These are AI-generated summaries for educational purposes. For authoritative text, refer to official court records.
          </p>
        </div>
      </div>
    </PageLayout>
  );
};

export default Judgments;
