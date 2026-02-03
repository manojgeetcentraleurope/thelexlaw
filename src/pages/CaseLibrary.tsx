import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Scale, 
  Gavel, 
  Home, 
  Heart, 
  Shield, 
  FileText, 
  ShoppingBag,
  ArrowRight,
  BookOpen,
  Target
} from 'lucide-react';
import { 
  sampleCases, 
  caseCategories, 
  getDifficultyColor, 
  getModeLabel,
  type CaseCategory,
  type SampleCase 
} from '@/data/sampleCases';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const categoryIcons: Record<CaseCategory, React.ElementType> = {
  criminal: Gavel,
  property: Home,
  matrimonial: Heart,
  constitutional: Shield,
  contract: FileText,
  consumer: ShoppingBag,
};

export default function CaseLibrary() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<CaseCategory | 'all'>('all');
  const [selectedCase, setSelectedCase] = useState<SampleCase | null>(null);

  const filteredCases = selectedCategory === 'all' 
    ? sampleCases 
    : sampleCases.filter(c => c.category === selectedCategory);

  const handleStartPractice = (caseData: SampleCase) => {
    // Navigate to home with case data in state
    navigate('/', { 
      state: { 
        casePrompt: `${getModeLabel(caseData.suggestedMode)}: ${caseData.facts}`,
        mode: caseData.suggestedMode 
      } 
    });
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center mx-auto mb-4 shadow-elevated">
            <BookOpen className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-foreground mb-2">
            Case Library
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Browse sample cases across different areas of law. Practice your arguments, 
            test your strategies, and improve your courtroom skills.
          </p>
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as CaseCategory | 'all')} className="mb-6">
          <ScrollArea className="w-full">
            <TabsList className="inline-flex h-auto p-1 bg-muted/50 mb-4">
              <TabsTrigger value="all" className="px-4 py-2">
                <Scale className="w-4 h-4 mr-2" />
                All Cases
              </TabsTrigger>
              {caseCategories.map((cat) => {
                const Icon = categoryIcons[cat.id];
                return (
                  <TabsTrigger key={cat.id} value={cat.id} className="px-4 py-2">
                    <Icon className="w-4 h-4 mr-2" />
                    {cat.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </ScrollArea>

          {/* Category Description */}
          {selectedCategory !== 'all' && (
            <p className="text-sm text-muted-foreground mb-4">
              {caseCategories.find(c => c.id === selectedCategory)?.description}
            </p>
          )}

          {/* Cases Grid */}
          <TabsContent value={selectedCategory} className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCases.map((caseItem) => {
                const Icon = categoryIcons[caseItem.category];
                return (
                  <Card 
                    key={caseItem.id} 
                    className="hover:border-secondary/50 transition-all cursor-pointer group"
                    onClick={() => setSelectedCase(caseItem)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/10 transition-colors">
                          <Icon className="w-5 h-5 text-secondary" />
                        </div>
                        <Badge variant="outline" className={getDifficultyColor(caseItem.difficulty)}>
                          {caseItem.difficulty}
                        </Badge>
                      </div>
                      <CardTitle className="text-base mt-3 leading-tight">
                        {caseItem.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {caseItem.summary}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-xs">
                          <Target className="w-3 h-3 mr-1" />
                          {getModeLabel(caseItem.suggestedMode)}
                        </Badge>
                        <Button variant="ghost" size="sm" className="text-secondary">
                          View Case
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>

        {/* Case Detail Dialog */}
        <Dialog open={!!selectedCase} onOpenChange={() => setSelectedCase(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            {selectedCase && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant="outline" className={getDifficultyColor(selectedCase.difficulty)}>
                      {selectedCase.difficulty}
                    </Badge>
                    <Badge variant="secondary">
                      {caseCategories.find(c => c.id === selectedCase.category)?.label}
                    </Badge>
                  </div>
                  <DialogTitle className="text-xl">{selectedCase.title}</DialogTitle>
                  <DialogDescription>{selectedCase.summary}</DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  {/* Facts */}
                  <div>
                    <h4 className="font-semibold text-sm text-foreground mb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-secondary" />
                      Case Facts
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed bg-muted/50 p-3 rounded-lg">
                      {selectedCase.facts}
                    </p>
                  </div>

                  {/* Issues */}
                  <div>
                    <h4 className="font-semibold text-sm text-foreground mb-2 flex items-center gap-2">
                      <Target className="w-4 h-4 text-secondary" />
                      Key Issues
                    </h4>
                    <ul className="space-y-2">
                      {selectedCase.issues.map((issue, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-secondary font-medium">{idx + 1}.</span>
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Suggested Mode */}
                  <div className="bg-secondary/10 p-3 rounded-lg">
                    <p className="text-sm">
                      <span className="font-medium text-secondary">Recommended:</span>{' '}
                      <span className="text-foreground">{getModeLabel(selectedCase.suggestedMode)}</span>
                      <span className="text-muted-foreground"> for this case</span>
                    </p>
                  </div>

                  {/* Action Button */}
                  <Button 
                    className="w-full" 
                    onClick={() => handleStartPractice(selectedCase)}
                  >
                    <Scale className="w-4 h-4 mr-2" />
                    Start Practice with LexMentor AI
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </PageLayout>
  );
}
