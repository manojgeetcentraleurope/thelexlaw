import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, ExternalLink, MessageCircle, FileText } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { bareActs } from '@/data/bareActs';

const BareActDetail = () => {
  const { actId } = useParams<{ actId: string }>();
  
  const act = bareActs.find((a) => a.id === actId);

  if (!act) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="font-serif text-2xl font-bold mb-4">Act Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The act you're looking for doesn't exist in our database.
          </p>
          <Link to="/bare-acts">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Library
            </Button>
          </Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/bare-acts" className="hover:text-foreground transition-colors">
            Bare Acts Library
          </Link>
          <span>/</span>
          <span className="text-foreground">{act.shortTitle}</span>
        </div>

        {/* Back Button */}
        <Link to="/bare-acts">
          <Button variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Library
          </Button>
        </Link>

        {/* Main Content */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="secondary">{act.year}</Badge>
                  <Badge variant="outline" className="capitalize">
                    {act.category}
                  </Badge>
                </div>
                <CardTitle className="font-serif text-2xl md:text-3xl mb-2">
                  {act.shortTitle}
                </CardTitle>
                <p className="text-muted-foreground">{act.title}</p>
              </div>
              <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-primary-foreground" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Description */}
            <div>
              <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                <FileText className="w-5 h-5 text-secondary" />
                Overview
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {act.description}
              </p>
            </div>

            {/* Key Provisions */}
            <div>
              <h3 className="font-semibold text-lg mb-3">Key Provisions</h3>
              <ul className="space-y-2">
                {act.keyProvisions.map((provision, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="w-6 h-6 rounded-full bg-secondary/20 text-secondary text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span className="text-muted-foreground">{provision}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* AI Assistance Card */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-secondary/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0">
                <MessageCircle className="w-6 h-6 text-secondary" />
              </div>
              <div className="flex-1">
                <h3 className="font-serif text-lg font-bold mb-2">Need Help Understanding?</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Ask our AI legal assistant for detailed explanations of specific sections, case interpretations, and practical applications.
                </p>
                <Link to={`/?q=Explain key provisions of ${act.title}`}>
                  <Button>
                    Ask AI Assistant
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* External Resources */}
        <div className="mt-8 p-6 bg-muted/50 rounded-xl">
          <h3 className="font-semibold mb-4">Official Resources</h3>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://www.indiacode.nic.in/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                India Code (Full Text)
              </Button>
            </a>
            <a
              href="https://legislative.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                Legislative Department
              </Button>
            </a>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            ⚖️ This information is for general educational purposes only. For the authoritative text, please refer to official sources.
          </p>
        </div>
      </div>
    </PageLayout>
  );
};

export default BareActDetail;
