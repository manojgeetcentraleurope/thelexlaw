import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Scale,
  Search,
  PlusCircle,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Diamond,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  LogOut,
  ArrowUp,
  ArrowDown,
  GraduationCap,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { INDIAN_STATES, SPECIALIZATIONS } from '@/data/lawyerOptions';
import type { Lawyer } from '@/lib/lawyerService';

const ITEMS_PER_PAGE = 20;

const LawyersList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterVerified, setFilterVerified] = useState<string>('all');
  const [filterPremium, setFilterPremium] = useState<string>('all');
  const [filterState, setFilterState] = useState<string>('all');
  const [filterSpec, setFilterSpec] = useState<string>('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedLawyers, setSelectedLawyers] = useState<string[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [lawyerToDelete, setLawyerToDelete] = useState<Lawyer | null>(null);

  useEffect(() => {
    checkAuthAndLoad();
  }, [searchQuery, filterVerified, filterPremium, filterState, filterSpec, sortBy, currentPage]);

  const checkAuthAndLoad = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      navigate('/admin');
      return;
    }

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .in('role', ['admin', 'editor']);

    if (!roles || roles.length === 0) {
      navigate('/admin');
      return;
    }

    loadLawyers();
  };

  const loadLawyers = async () => {
    setIsLoading(true);
    
    let query = supabase
      .from('lawyers')
      .select('*', { count: 'exact' });

    // Apply filters
    if (searchQuery) {
      query = query.or(`name.ilike.%${searchQuery}%,city.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`);
    }

    if (filterVerified !== 'all') {
      query = query.eq('is_verified', filterVerified === 'verified');
    }

    if (filterPremium !== 'all') {
      query = query.eq('is_premium', filterPremium === 'premium');
    }

    if (filterState !== 'all') {
      query = query.eq('state', filterState);
    }

    if (filterSpec !== 'all') {
      query = query.contains('specializations', [filterSpec]);
    }

    // Sorting
    const sortConfig: Record<string, { column: string; ascending: boolean }> = {
      created_at: { column: 'created_at', ascending: false },
      name: { column: 'name', ascending: true },
      experience: { column: 'experience_years', ascending: false },
    };

    const sort = sortConfig[sortBy] || sortConfig.created_at;
    query = query.order(sort.column, { ascending: sort.ascending });

    // Pagination
    const from = (currentPage - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;
    query = query.range(from, to);

    const { data, count, error } = await query;

    if (error) {
      toast({ title: 'Error', description: 'Failed to load lawyers', variant: 'destructive' });
    } else {
      setLawyers((data || []) as Lawyer[]);
      setTotalCount(count || 0);
    }

    setIsLoading(false);
  };

  const handleDelete = async () => {
    if (!lawyerToDelete) return;

    const { error } = await supabase
      .from('lawyers')
      .update({ is_active: false })
      .eq('id', lawyerToDelete.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete lawyer', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Lawyer removed from directory' });
      loadLawyers();
    }

    setDeleteDialogOpen(false);
    setLawyerToDelete(null);
  };

  const handleBulkVerify = async () => {
    if (selectedLawyers.length === 0) return;

    const { error } = await supabase
      .from('lawyers')
      .update({ is_verified: true })
      .in('id', selectedLawyers);

    if (error) {
      toast({ title: 'Error', description: 'Failed to verify lawyers', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: `${selectedLawyers.length} lawyers verified` });
      setSelectedLawyers([]);
      loadLawyers();
    }
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'City', 'State', 'Experience', 'Verified', 'Premium'];
    const rows = lawyers.map(l => [
      l.name,
      l.email || '',
      l.phone || '',
      l.city,
      l.state,
      l.experience_years.toString(),
      l.is_verified ? 'Yes' : 'No',
      l.is_premium ? 'Yes' : 'No',
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lawyers-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSelectLawyer = (id: string) => {
    setSelectedLawyers(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedLawyers.length === lawyers.length) {
      setSelectedLawyers([]);
    } else {
      setSelectedLawyers(lawyers.map(l => l.id));
    }
  };

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/admin/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <Scale className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="font-serif font-bold">Lawyers Management</h1>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/admin/lawyers/new">
              <Button>
                <PlusCircle className="w-4 h-4 mr-2" />
                Add Lawyer
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-6 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search name, city, email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <Select value={filterVerified} onValueChange={setFilterVerified}>
                <SelectTrigger>
                  <SelectValue placeholder="Verification" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="unverified">Unverified</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterPremium} onValueChange={setFilterPremium}>
                <SelectTrigger>
                  <SelectValue placeholder="Premium" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterState} onValueChange={setFilterState}>
                <SelectTrigger>
                  <SelectValue placeholder="State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {INDIAN_STATES.map((state) => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterSpec} onValueChange={setFilterSpec}>
                <SelectTrigger>
                  <SelectValue placeholder="Specialization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specializations</SelectItem>
                  {SPECIALIZATIONS.map((spec) => (
                    <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at">Recent First</SelectItem>
                  <SelectItem value="name">Name (A-Z)</SelectItem>
                  <SelectItem value="experience">Experience</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Bulk Actions */}
        {selectedLawyers.length > 0 && (
          <div className="bg-secondary/10 border rounded-lg p-3 mb-4 flex items-center justify-between">
            <span className="text-sm">{selectedLawyers.length} lawyer(s) selected</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleBulkVerify}>
                <CheckCircle className="w-4 h-4 mr-1" />
                Verify Selected
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSelectedLawyers([])}>
                Clear
              </Button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing {lawyers.length} of {totalCount} lawyers
          </p>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedLawyers.length === lawyers.length && lawyers.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Lawyer</TableHead>
                  <TableHead>Specialization</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : lawyers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No lawyers found
                    </TableCell>
                  </TableRow>
                ) : (
                  lawyers.map((lawyer) => (
                    <TableRow key={lawyer.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedLawyers.includes(lawyer.id)}
                          onCheckedChange={() => toggleSelectLawyer(lawyer.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                            {lawyer.profile_image ? (
                              <img src={lawyer.profile_image} alt={lawyer.name} className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                              <span className="text-sm font-medium">{lawyer.name.charAt(0)}</span>
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{lawyer.name}</p>
                            <p className="text-xs text-muted-foreground">{lawyer.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {lawyer.specializations[0] || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {lawyer.city}, {lawyer.state}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-medium w-6 text-center">{(lawyer as any).priority_order || 0}</span>
                          <div className="flex flex-col">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5"
                              onClick={async (e) => {
                                e.stopPropagation();
                                await supabase.from('lawyers').update({ priority_order: ((lawyer as any).priority_order || 0) + 1 }).eq('id', lawyer.id);
                                loadLawyers();
                              }}
                            >
                              <ArrowUp className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5"
                              onClick={async (e) => {
                                e.stopPropagation();
                                await supabase.from('lawyers').update({ priority_order: Math.max(0, ((lawyer as any).priority_order || 0) - 1) }).eq('id', lawyer.id);
                                loadLawyers();
                              }}
                            >
                              <ArrowDown className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="ml-2 flex items-center gap-1">
                            <Switch
                              checked={(lawyer as any).is_mentor || false}
                              onCheckedChange={async (checked) => {
                                await supabase.from('lawyers').update({ is_mentor: checked }).eq('id', lawyer.id);
                                loadLawyers();
                              }}
                            />
                            <GraduationCap className={`w-3.5 h-3.5 ${(lawyer as any).is_mentor ? 'text-blue-500' : 'text-muted-foreground/40'}`} />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {lawyer.is_verified ? (
                            <Badge className="bg-blue-500 text-white">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Verified
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-muted-foreground">
                              <XCircle className="w-3 h-3 mr-1" />
                              Unverified
                            </Badge>
                          )}
                          {lawyer.is_premium && (
                            <Badge className="bg-amber-500 text-white">
                              <Diamond className="w-3 h-3 mr-1" />
                              Premium
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link to={`/lawyer/${lawyer.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link to={`/admin/lawyers/${lawyer.id}`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => {
                              setLawyerToDelete(lawyer);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Lawyer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {lawyerToDelete?.name} from the directory? 
              This will hide their profile from public view.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default LawyersList;
