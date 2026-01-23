import { useState, useMemo, Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Search, Gavel, ChevronRight, Users, Home, Shield, AlertTriangle, Scale } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ipcSections, crpcSections } from '@/data/ipcSections';
import { HeaderAd, InArticleAd, FooterAd } from '@/components/ads/AdSense';

const categoryIcons: Record<string, React.ReactNode> = {
  'offences-against-body': <AlertTriangle className="w-4 h-4" />,
  'property': <Home className="w-4 h-4" />,
  'women': <Users className="w-4 h-4" />,
  'state': <Shield className="w-4 h-4" />,
  'other': <Scale className="w-4 h-4" />,
  'arrest': <Gavel className="w-4 h-4" />,
  'fir': <Gavel className="w-4 h-4" />,
  'investigation': <Search className="w-4 h-4" />,
  'bail': <Scale className="w-4 h-4" />,
  'chargesheet': <Gavel className="w-4 h-4" />,
  'confession': <Gavel className="w-4 h-4" />,
  'remand': <Gavel className="w-4 h-4" />,
};

const IPCExplorer = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('ipc');

  const filteredIPC = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return ipcSections.filter(
      (section) =>
        section.section.includes(query) ||
        section.title.toLowerCase().includes(query) ||
        section.keywords.some((k) => k.includes(query))
    );
  }, [searchQuery]);

  const filteredCrPC = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return crpcSections.filter(
      (section) =>
        section.section.includes(query) ||
        section.title.toLowerCase().includes(query) ||
        section.keywords.some((k) => k.includes(query))
    );
  }, [searchQuery]);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Top Ad */}
        <HeaderAd className="mb-6" />

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-2">
            IPC & CrPC <span className="text-secondary">Explorer</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Search and explore sections of the Indian Penal Code and Criminal Procedure Code.
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by section number, title, or keyword (e.g., 420, theft, bail)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-lg"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="ipc">
              <Gavel className="w-4 h-4 mr-2" />
              IPC ({filteredIPC.length})
            </TabsTrigger>
            <TabsTrigger value="crpc">
              <Scale className="w-4 h-4 mr-2" />
              CrPC ({filteredCrPC.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ipc" className="space-y-4">
            {filteredIPC.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No sections found matching your search.</p>
              </Card>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredIPC.map((section, index) => (
                    <Fragment key={section.section}>
                      <Link to={`/ipc/${section.section}`}>
                        <Card className="h-full hover:shadow-elevated transition-all duration-300 hover:border-secondary/50 cursor-pointer group">
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                              <Badge variant="secondary" className="mb-2">
                                Section {section.section}
                              </Badge>
                              <span className="text-muted-foreground group-hover:text-secondary transition-colors">
                                {categoryIcons[section.category]}
                              </span>
                            </div>
                            <CardTitle className="text-lg font-serif group-hover:text-secondary transition-colors">
                              {section.title}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {section.description}
                            </p>
                            <div className="flex items-center justify-between">
                              <Badge variant="outline" className="text-xs">
                                {section.punishment.slice(0, 30)}...
                              </Badge>
                              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-secondary transition-colors" />
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                      {/* Ad after every 4th section */}
                      {(index + 1) % 4 === 0 && index < filteredIPC.length - 1 && (
                        <div className="md:col-span-2">
                          <InArticleAd />
                        </div>
                      )}
                    </Fragment>
                  ))}
                </div>
                <FooterAd className="mt-6" />
              </>
            )}
          </TabsContent>

          <TabsContent value="crpc" className="space-y-4">
            {filteredCrPC.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No sections found matching your search.</p>
              </Card>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredCrPC.map((section, index) => (
                    <Fragment key={section.section}>
                      <Link to={`/crpc/${section.section}`}>
                        <Card className="h-full hover:shadow-elevated transition-all duration-300 hover:border-secondary/50 cursor-pointer group">
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                              <Badge variant="secondary" className="mb-2">
                                Section {section.section}
                              </Badge>
                              <span className="text-muted-foreground group-hover:text-secondary transition-colors">
                                {categoryIcons[section.category]}
                              </span>
                            </div>
                            <CardTitle className="text-lg font-serif group-hover:text-secondary transition-colors">
                              {section.title}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {section.description}
                            </p>
                            <div className="flex items-center justify-between">
                              <Badge variant="outline" className="text-xs capitalize">
                                {section.category}
                              </Badge>
                              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-secondary transition-colors" />
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                      {/* Ad after every 4th section */}
                      {(index + 1) % 4 === 0 && index < filteredCrPC.length - 1 && (
                        <div className="md:col-span-2">
                          <InArticleAd />
                        </div>
                      )}
                    </Fragment>
                  ))}
                </div>
                <FooterAd className="mt-6" />
              </>
            )}
          </TabsContent>
        </Tabs>

        {/* SEO Content */}
        <div className="mt-12 p-6 bg-muted/50 rounded-xl">
          <h2 className="font-serif text-xl font-bold mb-4">Understanding IPC & CrPC</h2>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
            <div>
              <h3 className="font-semibold text-foreground mb-2">Indian Penal Code (IPC)</h3>
              <p>
                The Indian Penal Code, 1860, is the main criminal code of India. It covers all substantive aspects of criminal law, defining offences and their punishments. Key sections like 302 (murder), 420 (cheating), and 498A (cruelty) are frequently referenced in criminal cases.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Code of Criminal Procedure (CrPC)</h3>
              <p>
                The CrPC, 1973, provides the procedural framework for criminal law. It covers arrest, bail, investigation, trial, and appeal procedures. Key sections include 154 (FIR), 438 (anticipatory bail), and 439 (bail by High Court).
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default IPCExplorer;
