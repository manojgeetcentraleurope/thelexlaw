import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { PageLayout } from '@/components/layout/PageLayout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search,
  MapPin,
  Briefcase,
  Scale,
  Phone,
  CheckCircle,
  Diamond,
  Filter,
  X,
  MessageCircle,
} from 'lucide-react';
import { SPECIALIZATIONS, COURT_LEVELS, LANGUAGES, INDIAN_STATES } from '@/data/lawyerOptions';
import type { Lawyer } from '@/lib/lawyerService';
import { generateWhatsAppLink } from '@/lib/lawyerService';
import { HeaderAd, FooterAd } from '@/components/ads/SmartAd';

const ITEMS_PER_PAGE = 12;

const LawyersDirectoryPage = () => {
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Filters
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>([]);
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedCourtLevels, setSelectedCourtLevels] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [experienceRange, setExperienceRange] = useState([0, 30]);
  const [feeRange, setFeeRange] = useState([0, 10000]);
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [premiumOnly, setPremiumOnly] = useState(false);
  
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadLawyers(true);
  }, [searchQuery, selectedSpecs, selectedState, selectedCity, selectedCourtLevels, selectedLanguages, experienceRange, feeRange, verifiedOnly, premiumOnly]);

  const loadLawyers = async (reset = false) => {
    if (reset) {
      setPage(1);
      setIsLoading(true);
    }

    let query = supabase
      .from('lawyers')
      .select('*')
      .eq('is_active', true);

    // Apply filters
    if (verifiedOnly) {
      query = query.eq('is_verified', true);
    }

    if (premiumOnly) {
      query = query.eq('is_premium', true);
    }

    if (searchQuery) {
      query = query.or(`name.ilike.%${searchQuery}%,city.ilike.%${searchQuery}%,bio.ilike.%${searchQuery}%`);
    }

    if (selectedSpecs.length > 0) {
      query = query.overlaps('specializations', selectedSpecs);
    }

    if (selectedState) {
      query = query.eq('state', selectedState);
    }

    if (selectedCity) {
      query = query.ilike('city', `%${selectedCity}%`);
    }

    if (selectedCourtLevels.length > 0) {
      query = query.overlaps('court_levels', selectedCourtLevels);
    }

    if (selectedLanguages.length > 0) {
      query = query.overlaps('languages', selectedLanguages);
    }

    query = query
      .gte('experience_years', experienceRange[0])
      .lte('experience_years', experienceRange[1])
      .gte('consultation_fee', feeRange[0])
      .lte('consultation_fee', feeRange[1]);

    // Order: Premium first, then experience
    query = query
      .order('is_premium', { ascending: false })
      .order('is_verified', { ascending: false })
      .order('experience_years', { ascending: false })
      .limit(ITEMS_PER_PAGE);

    const { data, error } = await query;

    if (!error && data) {
      setLawyers(data as Lawyer[]);
      setHasMore(data.length === ITEMS_PER_PAGE);
    }

    setIsLoading(false);
  };

  const loadMore = async () => {
    const nextPage = page + 1;
    let query = supabase
      .from('lawyers')
      .select('*')
      .eq('is_active', true);

    if (verifiedOnly) query = query.eq('is_verified', true);
    if (premiumOnly) query = query.eq('is_premium', true);
    if (searchQuery) query = query.or(`name.ilike.%${searchQuery}%,city.ilike.%${searchQuery}%`);
    if (selectedSpecs.length > 0) query = query.overlaps('specializations', selectedSpecs);
    if (selectedState) query = query.eq('state', selectedState);

    query = query
      .order('is_premium', { ascending: false })
      .order('experience_years', { ascending: false })
      .range((nextPage - 1) * ITEMS_PER_PAGE, nextPage * ITEMS_PER_PAGE - 1);

    const { data } = await query;

    if (data) {
      setLawyers(prev => [...prev, ...data as Lawyer[]]);
      setHasMore(data.length === ITEMS_PER_PAGE);
      setPage(nextPage);
    }
  };

  const clearFilters = () => {
    setSelectedSpecs([]);
    setSelectedState('');
    setSelectedCity('');
    setSelectedCourtLevels([]);
    setSelectedLanguages([]);
    setExperienceRange([0, 30]);
    setFeeRange([0, 10000]);
    setVerifiedOnly(true);
    setPremiumOnly(false);
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedSpecs.length > 0) count++;
    if (selectedState) count++;
    if (selectedCity) count++;
    if (selectedCourtLevels.length > 0) count++;
    if (selectedLanguages.length > 0) count++;
    if (experienceRange[0] > 0 || experienceRange[1] < 30) count++;
    if (feeRange[0] > 0 || feeRange[1] < 10000) count++;
    if (premiumOnly) count++;
    return count;
  }, [selectedSpecs, selectedState, selectedCity, selectedCourtLevels, selectedLanguages, experienceRange, feeRange, premiumOnly]);

  const toggleSpec = (spec: string) => {
    setSelectedSpecs(prev =>
      prev.includes(spec) ? prev.filter(s => s !== spec) : [...prev, spec]
    );
  };

  const toggleCourtLevel = (level: string) => {
    setSelectedCourtLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  return (
    <PageLayout>
      <SEOHead
        title="Find Best Lawyers in India | Verified Legal Experts Directory"
        description="Browse verified lawyers across India. Filter by specialization, location, experience. Find criminal, civil, family, corporate law experts with instant WhatsApp contact."
        keywords={['find lawyer India', 'best advocate near me', 'verified lawyers directory', 'legal experts India']}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <HeaderAd className="mb-6" />

        {/* Hero */}
        <div className="bg-gradient-to-br from-primary/10 via-secondary/5 to-background rounded-2xl p-8 mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
            Find <span className="text-secondary">Expert Legal Counsel</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mb-6">
            Browse verified lawyers across India. Filter by specialization, experience, and location.
          </p>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by name, city, or specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-base"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="h-12"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {activeFiltersCount > 0 && (
                <Badge className="ml-2 bg-secondary text-secondary-foreground">{activeFiltersCount}</Badge>
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          {showFilters && (
            <aside className="lg:w-72 shrink-0">
              <Card>
                <CardContent className="p-4 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Filters</h3>
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      <X className="w-4 h-4 mr-1" />
                      Clear
                    </Button>
                  </div>

                  {/* Specialization */}
                  <div className="space-y-2">
                    <Label className="font-medium">Specialization</Label>
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {SPECIALIZATIONS.map((spec) => (
                        <div key={spec} className="flex items-center space-x-2">
                          <Checkbox
                            id={`filter-${spec}`}
                            checked={selectedSpecs.includes(spec)}
                            onCheckedChange={() => toggleSpec(spec)}
                          />
                          <Label htmlFor={`filter-${spec}`} className="text-sm cursor-pointer">
                            {spec}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Location */}
                  <div className="space-y-2">
                    <Label className="font-medium">State</Label>
                    <Select value={selectedState} onValueChange={setSelectedState}>
                      <SelectTrigger>
                        <SelectValue placeholder="All States" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All States</SelectItem>
                        {INDIAN_STATES.map((state) => (
                          <SelectItem key={state} value={state}>{state}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="font-medium">City</Label>
                    <Input
                      placeholder="Enter city..."
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                    />
                  </div>

                  {/* Court Levels */}
                  <div className="space-y-2">
                    <Label className="font-medium">Court Level</Label>
                    <div className="space-y-1">
                      {COURT_LEVELS.map((level) => (
                        <div key={level} className="flex items-center space-x-2">
                          <Checkbox
                            id={`court-${level}`}
                            checked={selectedCourtLevels.includes(level)}
                            onCheckedChange={() => toggleCourtLevel(level)}
                          />
                          <Label htmlFor={`court-${level}`} className="text-sm cursor-pointer">
                            {level}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Experience Range */}
                  <div className="space-y-3">
                    <Label className="font-medium">Experience (years)</Label>
                    <Slider
                      value={experienceRange}
                      onValueChange={setExperienceRange}
                      min={0}
                      max={30}
                      step={1}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{experienceRange[0]} yrs</span>
                      <span>{experienceRange[1]}+ yrs</span>
                    </div>
                  </div>

                  {/* Fee Range */}
                  <div className="space-y-3">
                    <Label className="font-medium">Consultation Fee (₹)</Label>
                    <Slider
                      value={feeRange}
                      onValueChange={setFeeRange}
                      min={0}
                      max={10000}
                      step={100}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>₹{feeRange[0]}</span>
                      <span>₹{feeRange[1]}</span>
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="space-y-2">
                    <Label className="font-medium">Languages</Label>
                    <div className="flex flex-wrap gap-1">
                      {LANGUAGES.slice(0, 6).map((lang) => (
                        <Badge
                          key={lang}
                          variant={selectedLanguages.includes(lang) ? 'default' : 'outline'}
                          className="cursor-pointer"
                          onClick={() => toggleLanguage(lang)}
                        >
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Quick Filters */}
                  <div className="space-y-2 pt-4 border-t">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="verified-only"
                        checked={verifiedOnly}
                        onCheckedChange={(v) => setVerifiedOnly(!!v)}
                      />
                      <Label htmlFor="verified-only" className="text-sm cursor-pointer">
                        Verified Only
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="premium-only"
                        checked={premiumOnly}
                        onCheckedChange={(v) => setPremiumOnly(!!v)}
                      />
                      <Label htmlFor="premium-only" className="text-sm cursor-pointer">
                        Premium Only
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </aside>
          )}

          {/* Lawyer Grid */}
          <main className="flex-1">
            {isLoading ? (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-16 w-16 rounded-full mx-auto mb-4" />
                      <Skeleton className="h-5 w-2/3 mx-auto mb-2" />
                      <Skeleton className="h-4 w-1/2 mx-auto mb-4" />
                      <Skeleton className="h-8 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : lawyers.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Scale className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Lawyers Found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your filters or search terms
                  </p>
                  <Button variant="outline" onClick={clearFilters}>
                    Clear All Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-4">
                  Showing {lawyers.length} lawyers
                </p>

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {lawyers.map((lawyer) => (
                    <Card key={lawyer.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                            {lawyer.profile_image ? (
                              <img
                                src={lawyer.profile_image}
                                alt={lawyer.name}
                                className="w-16 h-16 rounded-full object-cover"
                              />
                            ) : (
                              <span className="text-xl font-bold text-secondary">
                                {lawyer.name.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold truncate">{lawyer.name}</h3>
                              {lawyer.is_verified && (
                                <CheckCircle className="w-4 h-4 text-blue-500 shrink-0" />
                              )}
                              {lawyer.is_premium && (
                                <Diamond className="w-4 h-4 text-amber-500 shrink-0" />
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {lawyer.specializations.slice(0, 2).map((spec) => (
                                <Badge key={spec} variant="secondary" className="text-xs">
                                  {spec}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 shrink-0" />
                            <span className="truncate">{lawyer.city}, {lawyer.state}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 shrink-0" />
                            <span>{lawyer.experience_years} years experience</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Scale className="w-4 h-4 shrink-0" />
                            <span>₹{lawyer.consultation_fee}/consultation</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Link to={`/lawyer/${lawyer.id}`} className="flex-1">
                            <Button variant="outline" className="w-full">
                              View Profile
                            </Button>
                          </Link>
                          <a
                            href={generateWhatsAppLink(lawyer)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button className="bg-[#25D366] hover:bg-[#128C7E] text-white">
                              <MessageCircle className="w-4 h-4" />
                            </Button>
                          </a>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {hasMore && (
                  <div className="text-center mt-8">
                    <Button variant="outline" onClick={loadMore}>
                      Load More Lawyers
                    </Button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>

        <FooterAd className="mt-8" />
      </div>
    </PageLayout>
  );
};

export default LawyersDirectoryPage;
