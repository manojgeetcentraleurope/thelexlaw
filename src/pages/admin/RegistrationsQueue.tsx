import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { REGISTRATION_STATUS } from '@/lib/registrationStatus';
import { Scale, ArrowLeft, CheckCircle, XCircle, Eye, FileText, Mail, Loader2 } from 'lucide-react';

const RegistrationsQueue = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectReasonMap, setRejectReasonMap] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [emailingId, setEmailingId] = useState<string | null>(null);

  const sendApprovalEmail = async (reg: any) => {
    setEmailingId(reg.id);
    try {
      const { data, error } = await supabase.functions.invoke('notify-lawyer-approved', {
        body: { registration_id: reg.id, email: reg.email, name: reg.name },
      });
      if (error || (data as any)?.error) {
        toast({
          title: 'Email failed',
          description: error?.message || (data as any)?.error || 'Could not send approval email.',
          variant: 'destructive',
        });
        return false;
      }
      toast({
        title: 'Approval email sent',
        description: `Magic sign-in link sent to ${reg.email}.`,
      });
      return true;
    } finally {
      setEmailingId(null);
    }
  };

  useEffect(() => {
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate('/admin'); return; }
      const { data: roles } = await supabase.from('user_roles').select('role')
        .eq('user_id', session.user.id).in('role', ['admin']);
      if (!roles?.length) { navigate('/admin'); return; }

      const { data } = await supabase.from('lawyer_registrations').select('*').order('submitted_at', { ascending: false });
      if (data) setRegistrations(data);
      setLoading(false);
    };
    load();
  }, [navigate]);

  const handleVerify = async (reg: any) => {
    // Create lawyer in lawyers table
    const { error: lawyerError } = await supabase.from('lawyers').insert({
      user_id: reg.user_id ?? null,
      name: reg.name,
      email: reg.email,
      phone: reg.phone,
      bar_council_id: reg.bar_council_number,
      state_bar_council: reg.state_bar_council,
      city: reg.city,
      state: reg.state,
      experience_years: reg.experience_years,
      specializations: Array.isArray(reg.specializations) ? reg.specializations : [],
      court_levels: Array.isArray(reg.court_levels) ? reg.court_levels : [],
      languages: Array.isArray(reg.languages) ? reg.languages : [],
      consultation_fee: reg.consultation_fee || 0,
      bio: reg.bio,
      office_address: reg.office_address,
      is_verified: true,
      is_active: true,
      is_premium: false,
    } as any);

    if (lawyerError) {
      toast({ title: 'Error', description: lawyerError.message, variant: 'destructive' });
      return;
    }

    // Update registration status
    const { error } = await supabase.from('lawyer_registrations')
      .update({ status: REGISTRATION_STATUS.VERIFIED, verified_at: new Date().toISOString() } as any)
      .eq('id', reg.id);

    if (!error) {
      setRegistrations(prev => prev.map(r => r.id === reg.id ? { ...r, status: REGISTRATION_STATUS.VERIFIED } : r));
      toast({ title: 'Verified!', description: `${reg.name} has been verified and added to the directory.` });
      // Auto-send approval email with magic sign-in link
      sendApprovalEmail(reg);
    }
  };

  const handleReject = async (id: string) => {
    const reason = rejectReasonMap[id];
    if (!reason?.trim()) {
      toast({ title: 'Reason Required', description: 'Please provide a rejection reason.', variant: 'destructive' });
      return;
    }

    const { error } = await supabase.from('lawyer_registrations')
      .update({ status: REGISTRATION_STATUS.REJECTED, rejection_reason: reason } as any)
      .eq('id', id);

    if (!error) {
      setRegistrations(prev => prev.map(r => r.id === id ? { ...r, status: REGISTRATION_STATUS.REJECTED, rejection_reason: reason } : r));
      setExpandedId(null);
      toast({ title: 'Rejected', description: 'Registration has been rejected.' });
    }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      [REGISTRATION_STATUS.PENDING]: 'bg-amber-100 text-amber-800',
      [REGISTRATION_STATUS.VERIFIED]: 'bg-green-100 text-green-800',
      [REGISTRATION_STATUS.REJECTED]: 'bg-red-100 text-red-800',
    };
    return map[status] || 'bg-muted text-muted-foreground';
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full" /></div>;

  const pending = registrations.filter(r => r.status === REGISTRATION_STATUS.PENDING);
  const others = registrations.filter(r => r.status !== REGISTRATION_STATUS.PENDING);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <Scale className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="font-serif font-bold">Lawyer Registrations ({pending.length} pending)</h1>
          </div>
          <Link to="/admin/dashboard"><Button variant="outline" size="sm"><ArrowLeft className="w-4 h-4 mr-2" />Dashboard</Button></Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {pending.length > 0 && (
          <div>
            <h2 className="font-semibold text-lg mb-3">Pending Verification</h2>
            <div className="space-y-4">
              {pending.map(reg => (
                <Card key={reg.id} className="border-amber-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{reg.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{reg.email} • {reg.phone}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {reg.city}, {reg.state} • Bar: {reg.bar_council_number} • {reg.experience_years} yrs exp
                        </p>
                      </div>
                      <Badge className={statusBadge(reg.status)}>{reg.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-1">
                      {(Array.isArray(reg.specializations) ? reg.specializations : []).map((s: string) => (
                        <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                    {reg.bio && <p className="text-sm text-muted-foreground">{reg.bio}</p>}
                    
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      {reg.certificate_url && <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> Certificate uploaded</span>}
                      {reg.sanad_url && <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> Sanad uploaded</span>}
                    </div>

                    <p className="text-xs text-muted-foreground">Submitted: {new Date(reg.submitted_at).toLocaleString()}</p>

                    {expandedId === reg.id ? (
                      <div className="space-y-2 pt-2 border-t">
                        <Input
                          placeholder="Rejection reason..."
                          value={rejectReasonMap[reg.id] || ''}
                          onChange={e => setRejectReasonMap(prev => ({ ...prev, [reg.id]: e.target.value }))}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" variant="destructive" onClick={() => handleReject(reg.id)}>
                            <XCircle className="w-3 h-3 mr-1" /> Confirm Reject
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setExpandedId(null)}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2 pt-2 border-t">
                        <Button size="sm" onClick={() => handleVerify(reg)}>
                          <CheckCircle className="w-3 h-3 mr-1" /> Verify & Add to Directory
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setExpandedId(reg.id)}>
                          <XCircle className="w-3 h-3 mr-1" /> Reject
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {others.length > 0 && (
          <div>
            <h2 className="font-semibold text-lg mb-3">Processed Registrations</h2>
            <div className="space-y-3">
              {others.map(reg => (
                <Card key={reg.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{reg.name}</p>
                        <p className="text-xs text-muted-foreground">{reg.city}, {reg.state} • {new Date(reg.submitted_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={statusBadge(reg.status)}>{reg.status}</Badge>
                        {reg.rejection_reason && <span className="text-xs text-muted-foreground">Reason: {reg.rejection_reason}</span>}
                        {reg.status === REGISTRATION_STATUS.VERIFIED && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={emailingId === reg.id}
                            onClick={() => sendApprovalEmail(reg)}
                          >
                            {emailingId === reg.id
                              ? <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                              : <Mail className="w-3 h-3 mr-1" />}
                            Resend approval email
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {registrations.length === 0 && (
          <Card><CardContent className="py-12 text-center text-muted-foreground">No lawyer registrations yet.</CardContent></Card>
        )}
      </div>
    </div>
  );
};

export default RegistrationsQueue;
