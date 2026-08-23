import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Scale, FileText, Users, Eye, PlusCircle, LogOut,
  LayoutDashboard, FolderOpen, UserCheck, Diamond, Briefcase,
  MessageSquare, ClipboardList, BarChart3, IndianRupee
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { REGISTRATION_STATUS } from '@/lib/registrationStatus';
import { User } from '@supabase/supabase-js';

interface DashboardStats {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  totalViews: number;
  totalLawyers: number;
  verifiedLawyers: number;
  premiumLawyers: number;
  pendingRegistrations: number;
  newContacts: number;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalBlogs: 0,
    publishedBlogs: 0,
    draftBlogs: 0,
    totalViews: 0,
    totalLawyers: 0,
    verifiedLawyers: 0,
    premiumLawyers: 0,
    pendingRegistrations: 0,
    newContacts: 0,
  });
  const [recentBlogs, setRecentBlogs] = useState<any[]>([]);
  const [recentLawyers, setRecentLawyers] = useState<any[]>([]);
  const [pendingVerification, setPendingVerification] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthAndLoadData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        navigate('/admin');
        return;
      }

      // Check admin role
      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', session.user.id)
        .in('role', ['admin', 'editor']);

      if (!roles || roles.length === 0) {
        await supabase.auth.signOut();
        navigate('/admin');
        return;
      }

      setUser(session.user);

      // Load stats
      const { data: blogs } = await supabase
        .from('blogs')
        .select('id, status, views_count');

      const { data: lawyers } = await supabase
        .from('lawyers')
        .select('id, is_verified, is_premium, is_active')
        .eq('is_active', true);

      if (blogs) {
        setStats(prev => ({
          ...prev,
          totalBlogs: blogs.length,
          publishedBlogs: blogs.filter(b => b.status === 'published').length,
          draftBlogs: blogs.filter(b => b.status === 'draft').length,
          totalViews: blogs.reduce((sum, b) => sum + (b.views_count || 0), 0),
        }));
      }

      if (lawyers) {
        setStats(prev => ({
          ...prev,
          totalLawyers: lawyers.length,
          verifiedLawyers: lawyers.filter(l => l.is_verified).length,
          premiumLawyers: lawyers.filter(l => l.is_premium).length,
        }));
      }

      // Load recent blogs
      const { data: recent } = await supabase
        .from('blogs')
        .select('id, title, status, created_at, views_count')
        .order('created_at', { ascending: false })
        .limit(5);

      if (recent) {
        setRecentBlogs(recent);
      }

      // Load recent lawyer registrations
      const { data: recentLawyerData } = await supabase
        .from('lawyers')
        .select('id, name, city, state, is_verified, is_premium, created_at, specializations')
        .order('created_at', { ascending: false })
        .limit(5);

      if (recentLawyerData) {
        setRecentLawyers(recentLawyerData);
      }

      // Load pending verification
      const { data: pendingData } = await supabase
        .from('lawyers')
        .select('id, name, city, state, created_at, specializations')
        .eq('is_verified', false)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(10);

      if (pendingData) {
        setPendingVerification(pendingData);
      }

      // Load registration and contact counts
      const { count: regCount } = await supabase.from('lawyer_registrations').select('*', { count: 'exact', head: true }).eq('status', REGISTRATION_STATUS.PENDING);
      const { count: contactCount } = await supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('status', 'new');
      setStats(prev => ({
        ...prev,
        pendingRegistrations: regCount || 0,
        newContacts: contactCount || 0,
      }));

      setIsLoading(false);
    };

    checkAuthAndLoadData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        navigate('/admin');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: 'Logged Out',
      description: 'You have been signed out.',
    });
    navigate('/admin');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <Scale className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-serif font-bold">TheLexLaw Admin</h1>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Link to="/">
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                View Site
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Grid */}
        <h2 className="font-semibold text-lg mb-4">Blog Stats</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Posts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBlogs}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Published
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary">{stats.publishedBlogs}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Drafts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-muted-foreground">{stats.draftBlogs}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Views
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        {/* Lawyer Stats */}
        <h2 className="font-semibold text-lg mb-4">Lawyer Directory Stats</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Total Lawyers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalLawyers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Verified
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.verifiedLawyers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Diamond className="w-4 h-4" />
                Premium
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{stats.premiumLawyers}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <h2 className="font-semibold text-lg mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Link to="/admin/blogs/new">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <PlusCircle className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">Create New Post</h3>
                <p className="text-sm text-muted-foreground">Write a new blog article</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/blogs">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <FileText className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">Manage Posts</h3>
                <p className="text-sm text-muted-foreground">Edit or delete existing posts</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/lawyers">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <Users className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">Manage Lawyers</h3>
                <p className="text-sm text-muted-foreground">Add, edit, verify lawyers</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/lawyers/new">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <UserCheck className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">Add New Lawyer</h3>
                <p className="text-sm text-muted-foreground">Register a new lawyer</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/registrations">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <ClipboardList className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">Registrations</h3>
                <p className="text-sm text-muted-foreground">{stats.pendingRegistrations} pending</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/subdomains">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <Users className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">Subdomains</h3>
                <p className="text-sm text-muted-foreground">White-label profiles</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/contacts">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <MessageSquare className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">Contacts</h3>
                <p className="text-sm text-muted-foreground">{stats.newContacts} new</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/kpis">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <BarChart3 className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">KPI Dashboard</h3>
                <p className="text-sm text-muted-foreground">Activations, CTR, exports</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/payments">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <IndianRupee className="w-10 h-10 text-secondary mb-3" />
                <h3 className="font-semibold">Payments</h3>
                <p className="text-sm text-muted-foreground">Verify UPI / Razorpay</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Pending Verification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                Pending Verification ({pendingVerification.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingVerification.length === 0 ? (
                <p className="text-muted-foreground text-center py-6">
                  No pending verifications 🎉
                </p>
              ) : (
                <div className="space-y-3">
                  {pendingVerification.slice(0, 5).map((lawyer) => (
                    <div key={lawyer.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{lawyer.name}</h4>
                        <p className="text-xs text-muted-foreground">
                          {lawyer.city}, {lawyer.state} • {lawyer.specializations?.[0] || 'N/A'}
                        </p>
                      </div>
                      <Link to={`/admin/lawyers/${lawyer.id}`}>
                        <Button size="sm" variant="outline">Review</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Registrations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Recent Registrations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentLawyers.length === 0 ? (
                <p className="text-muted-foreground text-center py-6">
                  No lawyers registered yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {recentLawyers.map((lawyer) => (
                    <div key={lawyer.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{lawyer.name}</h4>
                        <p className="text-xs text-muted-foreground">
                          {new Date(lawyer.created_at).toLocaleDateString()} • {lawyer.city}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {lawyer.is_verified && (
                          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">Verified</span>
                        )}
                        {lawyer.is_premium && (
                          <span className="px-2 py-1 text-xs rounded-full bg-amber-100 text-amber-800">Premium</span>
                        )}
                        <Link to={`/admin/lawyers/${lawyer.id}`}>
                          <Button size="sm" variant="ghost"><Eye className="w-4 h-4" /></Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Posts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LayoutDashboard className="w-5 h-5" />
              Recent Posts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentBlogs.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No posts yet. Create your first post!
              </p>
            ) : (
              <div className="space-y-4">
                {recentBlogs.map((blog) => (
                  <div key={blog.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{blog.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {new Date(blog.created_at).toLocaleDateString()} • {blog.views_count || 0} views
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        blog.status === 'published' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {blog.status}
                      </span>
                      <Link to={`/admin/blogs/${blog.id}`}>
                        <Button variant="outline" size="sm">Edit</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
