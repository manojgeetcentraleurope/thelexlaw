import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Scale, ArrowLeft, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LawyerForm, type LawyerFormData } from '@/components/admin/LawyerForm';

const LawyerEditor = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [initialData, setInitialData] = useState<Partial<LawyerFormData> | null>(null);
  const isEditing = Boolean(id && id !== 'new');

  useEffect(() => {
    checkAuth();
    if (isEditing) {
      loadLawyer();
    } else {
      setInitialData({});
    }
  }, [id]);

  const checkAuth = async () => {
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
    }
  };

  const loadLawyer = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('lawyers')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      toast({ title: 'Error', description: 'Lawyer not found', variant: 'destructive' });
      navigate('/admin/lawyers');
    } else {
      // Transform data for form
      setInitialData({
        name: data.name,
        email: data.email || '',
        phone: data.phone || '+91',
        whatsapp: data.whatsapp || '',
        bar_council_id: data.bar_council_id || '',
        state_bar_council: (data as any).state_bar_council || '',
        experience_years: data.experience_years,
        specializations: data.specializations,
        practice_areas: (data as any).practice_areas || '',
        court_levels: (data as any).court_levels || [],
        languages: (data as any).languages || ['English', 'Hindi'],
        city: data.city,
        state: data.state,
        office_address: (data as any).office_address || '',
        bio: data.bio || '',
        consultation_fee: data.consultation_fee,
        is_verified: data.is_verified,
        is_premium: data.is_premium,
        premium_plan: (data as any).premium_plan || '',
        premium_start_date: (data as any).premium_start_date || '',
        premium_end_date: (data as any).premium_end_date || '',
        is_active: data.is_active,
      });
    }
    setIsLoading(false);
  };

  const handleSubmit = async (data: LawyerFormData) => {
    setIsSaving(true);

    // Check for duplicate email
    if (!isEditing) {
      const { data: existing } = await supabase
        .from('lawyers')
        .select('id')
        .eq('email', data.email)
        .maybeSingle();

      if (existing) {
        toast({ title: 'Error', description: 'A lawyer with this email already exists', variant: 'destructive' });
        setIsSaving(false);
        return;
      }
    }

    const lawyerData = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      whatsapp: data.whatsapp || null,
      bar_council_id: data.bar_council_id,
      state_bar_council: data.state_bar_council || null,
      experience_years: data.experience_years,
      specializations: data.specializations,
      practice_areas: data.practice_areas || null,
      court_levels: data.court_levels || [],
      languages: data.languages,
      city: data.city,
      state: data.state,
      office_address: data.office_address || null,
      bio: data.bio || null,
      consultation_fee: data.consultation_fee,
      is_verified: data.is_verified,
      is_premium: data.is_premium,
      premium_plan: data.is_premium ? data.premium_plan : null,
      premium_start_date: data.is_premium ? data.premium_start_date : null,
      premium_end_date: data.is_premium ? data.premium_end_date : null,
      is_active: data.is_active,
    };

    let error;
    if (isEditing) {
      ({ error } = await supabase.from('lawyers').update(lawyerData).eq('id', id));
    } else {
      ({ error } = await supabase.from('lawyers').insert(lawyerData));
    }

    setIsSaving(false);

    if (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save lawyer',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: isEditing ? 'Lawyer updated successfully' : 'Lawyer added successfully',
      });
      navigate('/admin/lawyers');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin');
  };

  if (isLoading || initialData === null) {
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
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/admin/lawyers">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <Scale className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="font-serif font-bold">
              {isEditing ? 'Edit Lawyer' : 'Add New Lawyer'}
            </h1>
          </div>

          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <LawyerForm
          initialData={initialData}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/lawyers')}
          isLoading={isSaving}
        />
      </div>
    </div>
  );
};

export default LawyerEditor;
