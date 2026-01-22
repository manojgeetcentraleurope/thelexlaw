import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Scale, AlertTriangle, BookOpen, ExternalLink, MessageCircle } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ipcSections, crpcSections } from '@/data/ipcSections';

interface SectionDetailProps {
  type: 'ipc' | 'crpc';
}

const SectionDetail = ({ type }: SectionDetailProps) => {
  const { section } = useParams<{ section: string }>();
  
  const sections = type === 'ipc' ? ipcSections : crpcSections;
  const sectionData = sections.find((s) => s.section === section);
  const actName = type === 'ipc' ? 'Indian Penal Code' : 'Code of Criminal Procedure';
  const actShort = type === 'ipc' ? 'IPC' : 'CrPC';

  if (!sectionData) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="font-serif text-2xl font-bold mb-4">Section Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The section you're looking for doesn't exist in our database.
          </p>
          <Link to="/ipc">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Explorer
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
          <Link to="/ipc" className="hover:text-foreground transition-colors">
            {actShort} Explorer
          </Link>
          <span>/</span>
          <span className="text-foreground">Section {section}</span>
        </div>

        {/* Back Button */}
        <Link to="/ipc">
          <Button variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All Sections
          </Button>
        </Link>

        {/* Main Content */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant="secondary" className="mb-3">
                  {actName}
                </Badge>
                <CardTitle className="font-serif text-2xl md:text-3xl">
                  Section {sectionData.section}: {sectionData.title}
                </CardTitle>
              </div>
              <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center shrink-0">
                <Scale className="w-6 h-6 text-primary-foreground" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Description */}
            <div>
              <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-secondary" />
                Legal Provision
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {sectionData.description}
              </p>
            </div>

            {/* Punishment (IPC only) */}
            {'punishment' in sectionData && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2 text-destructive">
                  <AlertTriangle className="w-5 h-5" />
                  Punishment
                </h3>
                <p className="text-foreground">{(sectionData as { punishment: string }).punishment}</p>
              </div>
            )}

            {/* Keywords */}
            <div>
              <h3 className="font-semibold text-lg mb-3">Related Terms</h3>
              <div className="flex flex-wrap gap-2">
                {sectionData.keywords.map((keyword: string) => (
                  <Badge key={keyword} variant="outline" className="capitalize">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <h3 className="font-semibold text-lg mb-2">Category</h3>
              <Badge className="capitalize">{sectionData.category.replace(/-/g, ' ')}</Badge>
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
                <h3 className="font-serif text-lg font-bold mb-2">Need More Details?</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Ask our AI legal assistant for detailed explanations, case examples, related sections, and procedural guidance.
                </p>
                <Link to={`/?q=Explain Section ${section} of ${actName}`}>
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
              href={`https://www.indiacode.nic.in/`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                India Code
              </Button>
            </a>
            <a
              href="https://main.sci.gov.in/judgments"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                Supreme Court Judgments
              </Button>
            </a>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            ⚖️ This information is for general educational purposes only and does not constitute legal advice.
            For matters specific to your situation, please consult a qualified advocate.
          </p>
        </div>
      </div>
    </PageLayout>
  );
};

export const IPCSectionDetail = () => <SectionDetail type="ipc" />;
export const CrPCSectionDetail = () => <SectionDetail type="crpc" />;
