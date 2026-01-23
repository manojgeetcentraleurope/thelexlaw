import { useState, useMemo, Fragment } from 'react';
import { Search, FileText, Download, Copy, Check, FileWarning, Handshake, ScrollText, AlertCircle, FileCheck } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { legalTemplates, templateCategories, LegalTemplate } from '@/data/legalTemplates';
import { HeaderAd, InArticleAd, FooterAd } from '@/components/ads/AdSense';

const categoryIcons: Record<string, React.ReactNode> = {
  'notice': <FileWarning className="w-5 h-5" />,
  'agreement': <Handshake className="w-5 h-5" />,
  'petition': <ScrollText className="w-5 h-5" />,
  'complaint': <AlertCircle className="w-5 h-5" />,
  'affidavit': <FileCheck className="w-5 h-5" />,
};

const LegalTemplates = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  const filteredTemplates = useMemo(() => {
    let filtered = legalTemplates;

    if (selectedCategory) {
      filtered = filtered.filter((t) => t.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query) ||
          t.useCase.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [searchQuery, selectedCategory]);

  const copyToClipboard = async (template: LegalTemplate) => {
    try {
      await navigator.clipboard.writeText(template.content);
      setCopiedId(template.id);
      toast({
        title: "Copied!",
        description: "Template copied to clipboard.",
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy template.",
        variant: "destructive",
      });
    }
  };

  const downloadTemplate = (template: LegalTemplate) => {
    const blob = new Blob([template.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: "Downloaded!",
      description: "Template saved to your device.",
    });
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Top Ad */}
        <HeaderAd className="mb-6" />

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-2">
            Legal <span className="text-secondary">Templates</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Ready-to-use templates for notices, agreements, petitions, and more.
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search templates by name or use case..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-lg"
          />
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          <Button
            variant={selectedCategory === null ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            All Templates
          </Button>
          {templateCategories.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className="flex items-center gap-2"
            >
              {categoryIcons[cat.id]}
              {cat.label}
            </Button>
          ))}
        </div>

        {/* Results */}
        {filteredTemplates.length === 0 ? (
          <Card className="p-8 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No templates found matching your criteria.</p>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map((template, index) => (
                <Fragment key={template.id}>
                  <Card className="h-full flex flex-col">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <Badge variant="secondary" className="mb-2 capitalize">
                          {template.category}
                        </Badge>
                        <span className="text-muted-foreground">
                          {categoryIcons[template.category]}
                        </span>
                      </div>
                      <CardTitle className="text-lg font-serif">
                        {template.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      <p className="text-sm text-muted-foreground mb-2">
                        {template.description}
                      </p>
                      <p className="text-xs text-muted-foreground mb-4 italic">
                        Use: {template.useCase}
                      </p>
                      
                      <div className="mt-auto flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="flex-1">
                              <FileText className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-3xl max-h-[80vh]">
                            <DialogHeader>
                              <DialogTitle className="font-serif">{template.title}</DialogTitle>
                            </DialogHeader>
                            <ScrollArea className="h-[60vh]">
                              <pre className="whitespace-pre-wrap text-sm font-mono bg-muted p-4 rounded-lg">
                                {template.content}
                              </pre>
                            </ScrollArea>
                            <div className="flex gap-2 mt-4">
                              <Button
                                onClick={() => copyToClipboard(template)}
                                className="flex-1"
                              >
                                {copiedId === template.id ? (
                                  <>
                                    <Check className="w-4 h-4 mr-2" />
                                    Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4 mr-2" />
                                    Copy
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => downloadTemplate(template)}
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Download
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => copyToClipboard(template)}
                        >
                          {copiedId === template.id ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadTemplate(template)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* In-article ad after every 3rd template */}
                  {(index + 1) % 3 === 0 && index < filteredTemplates.length - 1 && (
                    <div className="md:col-span-2 lg:col-span-3">
                      <InArticleAd />
                    </div>
                  )}
                </Fragment>
              ))}
            </div>

            {/* Bottom ad after templates grid */}
            <FooterAd className="mt-6" />
          </>
        )}

        {/* SEO Content */}
        <div className="mt-12 p-6 bg-muted/50 rounded-xl">
          <h2 className="font-serif text-xl font-bold mb-4">About Legal Templates</h2>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
            <div>
              <h3 className="font-semibold text-foreground mb-2">General Templates</h3>
              <p>
                These templates are general formats for educational purposes. They should be modified according to your specific circumstances and may require legal review before use.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">When to Use</h3>
              <p>
                Use these templates as a starting point for drafting legal documents. For legally binding documents, always consult a qualified advocate to ensure compliance with applicable laws.
              </p>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            ⚖️ These templates are for general informational purposes only. Modify according to your needs and consult a qualified advocate for legal matters.
          </p>
        </div>
      </div>
    </PageLayout>
  );
};

export default LegalTemplates;
