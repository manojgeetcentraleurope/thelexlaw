import { useState, useMemo, Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, ChevronRight, Scale, Gavel, FileText, Users, Home, Building, ShoppingCart, Monitor, Leaf } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { bareActs, actCategories, BareAct } from '@/data/bareActs';
import { HeaderAd, InArticleAd, FooterAd } from '@/components/ads/AdSense';

const categoryIcons: Record<string, React.ReactNode> = {
  'constitutional': <Scale className="w-5 h-5" />,
  'criminal': <Gavel className="w-5 h-5" />,
  'civil': <FileText className="w-5 h-5" />,
  'family': <Users className="w-5 h-5" />,
  'property': <Home className="w-5 h-5" />,
  'corporate': <Building className="w-5 h-5" />,
  'consumer': <ShoppingCart className="w-5 h-5" />,
  'it': <Monitor className="w-5 h-5" />,
  'environmental': <Leaf className="w-5 h-5" />,
};

const BareActsLibrary = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredActs = useMemo(() => {
    let filtered = bareActs;

    if (selectedCategory) {
      filtered = filtered.filter((act) => act.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (act) =>
          act.title.toLowerCase().includes(query) ||
          act.shortTitle.toLowerCase().includes(query) ||
          act.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [searchQuery, selectedCategory]);

  const groupedByCategory = useMemo(() => {
    const groups: Record<string, BareAct[]> = {};
    filteredActs.forEach((act) => {
      if (!groups[act.category]) {
        groups[act.category] = [];
      }
      groups[act.category].push(act);
    });
    return groups;
  }, [filteredActs]);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Top Ad */}
        <HeaderAd className="mb-6" />

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-2">
            Bare Acts <span className="text-secondary">Library</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Comprehensive collection of Indian statutes and legislation.
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by act name, short title, or keyword..."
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
            All Acts
          </Button>
          {actCategories.map((cat) => (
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
        {filteredActs.length === 0 ? (
          <Card className="p-8 text-center">
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No acts found matching your criteria.</p>
          </Card>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedByCategory).map(([category, acts], categoryIndex) => (
              <Fragment key={category}>
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-secondary">{categoryIcons[category]}</span>
                    <h2 className="font-serif text-xl font-bold capitalize">
                      {category.replace(/-/g, ' ')} Laws
                    </h2>
                    <Badge variant="outline">{acts.length}</Badge>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {acts.map((act) => (
                      <Link key={act.id} to={`/bare-acts/${act.id}`}>
                        <Card className="h-full hover:shadow-elevated transition-all duration-300 hover:border-secondary/50 cursor-pointer group">
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                              <Badge variant="secondary" className="mb-2">
                                {act.year}
                              </Badge>
                              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-secondary transition-colors" />
                            </div>
                            <CardTitle className="text-lg font-serif group-hover:text-secondary transition-colors">
                              {act.shortTitle}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-xs text-muted-foreground mb-3">
                              {act.title}
                            </p>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {act.description}
                            </p>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
                
                {/* Ad after every 2nd category */}
                {(categoryIndex + 1) % 2 === 0 && categoryIndex < Object.entries(groupedByCategory).length - 1 && (
                  <InArticleAd />
                )}
              </Fragment>
            ))}

            {/* Footer Ad */}
            <FooterAd className="mt-6" />
          </div>
        )}

        {/* SEO Content */}
        <div className="mt-12 p-6 bg-muted/50 rounded-xl">
          <h2 className="font-serif text-xl font-bold mb-4">About Indian Bare Acts</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Bare Acts are the original text of laws as enacted by the legislature, without any interpretation or commentary. 
            They form the primary source of law in India and are essential for legal research and understanding.
          </p>
          <p className="text-sm text-muted-foreground">
            Our library covers major Indian statutes including the Constitution of India, Indian Penal Code, 
            Criminal Procedure Code, Civil Procedure Code, Contract Act, and various other central legislations.
          </p>
        </div>
      </div>
    </PageLayout>
  );
};

export default BareActsLibrary;
