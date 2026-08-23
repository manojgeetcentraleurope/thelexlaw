import { useEffect, useMemo, useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Copy, Share2, ExternalLink, Loader2, Search, Eye, MessageCircle, Phone, TrendingUp, IndianRupee, Inbox as InboxIcon } from 'lucide-react';
import { SUBDOMAIN_ROOT } from '@/lib/slug';

const ACCENT_PRESETS = ['#1a365d', '#7c2d12', '#064e3b', '#581c87', '#0f172a', '#9a3412'];

type Inquiry = {
  id: string;
  visitor_name: string;
  visitor_phone: string | null;
  visitor_email: string | null;
  inquiry_text: string | null;
  status: string;
  case_value_inr: number | null;
  lawyer_notes: string | null;
  is_read: boolean;
  created_at: string;
  status_updated_at: string | null;
};

const STATUS_OPTIONS = [
  { value: 'new', label: 'New', color: 'bg-blue-600' },
  { value: 'contacted', label: 'In Progress', color: 'bg-amber-500' },
  { value: 'converted', label: 'Converted', color: 'bg-green-600' },
  { value: 'closed', label: 'Closed', color: 'bg-muted-foreground' },
];

const startOfWeek = () => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - d.getDay()); return d; };
const startOfMonth = () => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(1); return d; };

const MyWebPresence = () => {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [lawyer, setLawyer] = useState<any>(null);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [events, setEvents] = useState<{ event_type: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingLawyer, setSavingLawyer] = useState(false);

  // Auth gate
  const [authChecked, setAuthChecked] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { session: s } } = await supabase.auth.getSession();
      setSession(s);
      if (s?.user) {
        // Link this account to its registration / directory row (idempotent, server-side).
        try { await supabase.rpc('claim_lawyer_identity' as any); } catch { /* non-fatal */ }
        const { data: roles } = await supabase
          .from('user_roles').select('role').eq('user_id', s.user.id).eq('role', 'admin');
        setIsAdmin(!!roles && roles.length > 0);
      }
      setAuthChecked(true);
    };
    init();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const load = async (slug: string) => {
    setLoading(true);
    const { data } = await supabase
      .from('lawyer_profiles')
      .select('*, lawyer:lawyers(*), registration:lawyer_registrations(user_id)')
      .eq('slug', slug)
      .maybeSingle();

    // Ownership check: admin OR the registration/directory row belongs to this account.
    const uid = session?.user?.id || '';
    const regOwnerId = (data as any)?.registration?.user_id || '';
    const lawyerOwnerId = (data as any)?.lawyer?.user_id || '';
    const isOwner = isAdmin || (!!uid && (uid === regOwnerId || uid === lawyerOwnerId));

    if (!data) {
      toast({ title: 'Not found', description: 'No subdomain with that slug.', variant: 'destructive' });
      setProfile(null); setLawyer(null); setInquiries([]); setEvents([]);
      setLoading(false); return;
    }
    if (!isOwner) {
      toast({ title: 'Access denied', description: 'This subdomain is not linked to your account.', variant: 'destructive' });
      setProfile(null); setLawyer(null); setInquiries([]); setEvents([]);
      setLoading(false); return;
    }

    setProfile(data);
    setLawyer((data as any)?.lawyer || null);
    const sinceWeek = startOfWeek().toISOString();
    const [{ data: inq }, { data: ev }] = await Promise.all([
      supabase.from('subdomain_inquiries').select('*').eq('lawyer_profile_id', data.id).order('created_at', { ascending: false }),
      supabase.from('subdomain_events').select('event_type,created_at').eq('slug', slug).gte('created_at', sinceWeek),
    ]);
    setInquiries((inq || []) as Inquiry[]);
    setEvents(ev || []);
    setLoading(false);
  };

  // Metrics (this week)
  const metrics = useMemo(() => {
    const views = events.filter(e => e.event_type === 'profile_view').length;
    const waClicks = events.filter(e => e.event_type === 'whatsapp_click').length;
    const phoneClicks = events.filter(e => e.event_type === 'phone_click').length;
    const sinceWeek = startOfWeek();
    const submissions = inquiries.filter(i => new Date(i.created_at) >= sinceWeek).length;
    const conv = views > 0 ? ((submissions / views) * 100).toFixed(1) : '0.0';
    return { views, waClicks, phoneClicks, submissions, conv };
  }, [events, inquiries]);

  // Inquiry buckets
  const buckets = useMemo(() => ({
    new: inquiries.filter(i => i.status === 'new'),
    contacted: inquiries.filter(i => i.status === 'contacted'),
    converted: inquiries.filter(i => i.status === 'converted'),
    closed: inquiries.filter(i => i.status === 'closed'),
  }), [inquiries]);

  // ROI (this month, status=converted, case_value present)
  const roi = useMemo(() => {
    const sinceMonth = startOfMonth();
    const converted = inquiries.filter(i => i.status === 'converted' && new Date(i.status_updated_at || i.created_at) >= sinceMonth);
    const values = converted.map(c => c.case_value_inr || 0).filter(v => v > 0);
    const cases = converted.length;
    const revenue = values.reduce((a, b) => a + b, 0);
    const avg = values.length ? Math.round(revenue / values.length) : 0;
    const cost = 999;
    const mult = cost > 0 && revenue > 0 ? (revenue / cost).toFixed(1) : '—';
    return { cases, avg, revenue, cost, mult };
  }, [inquiries]);

  const save = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase.from('lawyer_profiles').update({
      tagline: profile.tagline,
      whatsapp_number: profile.whatsapp_number,
      office_address: profile.office_address,
      custom_accent_color: profile.custom_accent_color,
      social_links: profile.social_links || {},
    }).eq('id', profile.id);
    setSaving(false);
    if (error) { toast({ title: 'Save failed', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Saved' });
  };

  const saveLawyer = async () => {
    if (!lawyer) return;
    setSavingLawyer(true);
    const specs = typeof lawyer._specsText === 'string'
      ? lawyer._specsText.split(',').map((s: string) => s.trim()).filter(Boolean)
      : lawyer.specializations;
    const { error } = await supabase.from('lawyers').update({
      name: lawyer.name,
      bio: lawyer.bio,
      consultation_fee: Number(lawyer.consultation_fee) || 0,
      specializations: specs,
      profile_image: lawyer.profile_image,
      phone: lawyer.phone,
      whatsapp: lawyer.whatsapp,
    }).eq('id', lawyer.id);
    setSavingLawyer(false);
    if (error) { toast({ title: 'Save failed', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Profile updated' });
  };

  const updateInquiry = async (id: string, patch: Partial<Inquiry>) => {
    const payload: any = { ...patch };
    if (patch.status) payload.status_updated_at = new Date().toISOString();
    const { error } = await supabase.from('subdomain_inquiries').update(payload).eq('id', id);
    if (error) { toast({ title: 'Update failed', description: error.message, variant: 'destructive' }); return; }
    setInquiries(prev => prev.map(i => i.id === id ? { ...i, ...payload } : i));
  };

  const markRead = async (id: string) => {
    await updateInquiry(id, { is_read: true, read_at: new Date().toISOString() } as any);
  };

  const url = profile ? `https://${profile.slug}.${SUBDOMAIN_ROOT}` : '';
  const previewUrl = profile ? `${window.location.origin}/p/${profile.slug}` : '';
  const copy = (s: string) => { navigator.clipboard.writeText(s); toast({ title: 'Copied' }); };
  const share = () => { const txt = `Check out my legal profile: ${url}`; window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank'); };

  const StatCard = ({ icon, label, value, hint }: any) => (
    <Card><CardContent className="pt-5">
      <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wide mb-1">{icon}{label}</div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
    </CardContent></Card>
  );

  // Pre-auth states
  if (!authChecked) {
    return (
      <PageLayout>
        <div className="max-w-md mx-auto px-4 py-20 text-center text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin mx-auto" />
        </div>
      </PageLayout>
    );
  }

  if (!session?.user) {
    return (
      <PageLayout>
        <div className="max-w-md mx-auto px-4 py-16">
          <Card>
            <CardHeader><CardTitle>Sign in required</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                The lawyer dashboard is private. Please sign in with the email you used during
                lawyer registration to access your subdomain, inbox, ROI and profile.
              </p>
              <Button asChild className="w-full">
                <a href="/admin">Sign in</a>
              </Button>
              <p className="text-xs">
                Not registered yet? <a href="/register-lawyer" className="underline">Register as a lawyer</a>.
              </p>
            </CardContent>
          </Card>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="font-serif text-3xl font-bold text-foreground mb-2">My Web Presence</h1>
        <p className="text-muted-foreground mb-6">
          Signed in as <span className="text-foreground font-medium">{session.user.email}</span>
          {isAdmin && <span className="ml-2 text-xs uppercase tracking-wide text-amber-600">admin</span>}
          {' · '}Manage your white-label subdomain at {SUBDOMAIN_ROOT}.
        </p>

        <Card className="mb-6">
          <CardContent className="pt-6 flex gap-2">
            <Input placeholder="Enter your slug (e.g. adv-rajesh-kumar)" value={search} onChange={e => setSearch(e.target.value.toLowerCase())} />
            <Button onClick={() => load(search.trim())} disabled={!search.trim() || loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}Load
            </Button>
          </CardContent>
        </Card>

        {profile && (
          <Tabs defaultValue="dashboard">
            <TabsList className="flex-wrap h-auto">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="inbox">Inbox ({buckets.new.length})</TabsTrigger>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="customise">Page Style</TabsTrigger>
              <TabsTrigger value="status">Status & Share</TabsTrigger>
            </TabsList>

            {/* DASHBOARD */}
            <TabsContent value="dashboard" className="space-y-6">
              <div>
                <h2 className="font-semibold text-lg text-foreground mb-3">Performance — this week</h2>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <StatCard icon={<Eye className="w-3.5 h-3.5" />} label="Profile views" value={metrics.views} />
                  <StatCard icon={<InboxIcon className="w-3.5 h-3.5" />} label="Form submissions" value={metrics.submissions} />
                  <StatCard icon={<MessageCircle className="w-3.5 h-3.5" />} label="WhatsApp clicks" value={metrics.waClicks} />
                  <StatCard icon={<Phone className="w-3.5 h-3.5" />} label="Phone clicks" value={metrics.phoneClicks} />
                  <StatCard icon={<TrendingUp className="w-3.5 h-3.5" />} label="Conversion" value={`${metrics.conv}%`} hint={`${metrics.submissions}/${metrics.views}`} />
                </div>
              </div>

              <div>
                <h2 className="font-semibold text-lg text-foreground mb-3">Inquiry pipeline</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <StatCard label="New (unread)" value={buckets.new.length} />
                  <StatCard label="In Progress" value={buckets.contacted.length} />
                  <StatCard label="Converted" value={buckets.converted.length} />
                  <StatCard label="Closed/Declined" value={buckets.closed.length} />
                </div>
              </div>

              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><IndianRupee className="w-5 h-5 text-amber-500" /> ROI — this month</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                  <div><div className="text-muted-foreground text-xs">Cases from platform</div><div className="text-xl font-bold">{roi.cases}</div></div>
                  <div><div className="text-muted-foreground text-xs">Avg case value</div><div className="text-xl font-bold">₹{roi.avg.toLocaleString('en-IN')}</div></div>
                  <div><div className="text-muted-foreground text-xs">Revenue generated</div><div className="text-xl font-bold text-green-600">₹{roi.revenue.toLocaleString('en-IN')}</div></div>
                  <div><div className="text-muted-foreground text-xs">Platform cost</div><div className="text-xl font-bold">₹{roi.cost}</div></div>
                  <div><div className="text-muted-foreground text-xs">ROI</div><div className="text-xl font-bold text-amber-600">{roi.mult === '—' ? '—' : `${roi.mult}x 🔥`}</div></div>
                </CardContent>
                <CardContent className="pt-0">
                  <p className="text-xs text-muted-foreground">Add a case value in the Inbox when marking an inquiry as Converted to populate this ROI.</p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* INBOX */}
            <TabsContent value="inbox">
              <Card>
                <CardHeader><CardTitle>Inquiries</CardTitle></CardHeader>
                <CardContent>
                  {inquiries.length === 0 ? <p className="text-muted-foreground text-sm">No inquiries yet.</p> : (
                    <Table>
                      <TableHeader><TableRow>
                        <TableHead>Received</TableHead><TableHead>Client</TableHead><TableHead>Query</TableHead>
                        <TableHead>Status</TableHead><TableHead>Case ₹</TableHead><TableHead /></TableRow></TableHeader>
                      <TableBody>
                        {inquiries.map(i => {
                          const s = STATUS_OPTIONS.find(x => x.value === i.status) || STATUS_OPTIONS[0];
                          return (
                            <TableRow key={i.id} className={i.is_read ? 'opacity-70' : 'font-medium'}>
                              <TableCell className="text-xs whitespace-nowrap">{new Date(i.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</TableCell>
                              <TableCell>
                                <div>{i.visitor_name}</div>
                                <div className="text-xs text-muted-foreground">{i.visitor_phone || i.visitor_email || '—'}</div>
                              </TableCell>
                              <TableCell className="max-w-[220px]"><div className="text-xs line-clamp-2">{i.inquiry_text}</div></TableCell>
                              <TableCell>
                                <Select value={i.status} onValueChange={(v) => updateInquiry(i.id, { status: v })}>
                                  <SelectTrigger className="h-8 w-[130px]"><Badge className={s.color + ' text-white'}>{s.label}</Badge></SelectTrigger>
                                  <SelectContent>{STATUS_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number" placeholder="0" className="h-8 w-24"
                                  defaultValue={i.case_value_inr ?? ''}
                                  onBlur={(e) => {
                                    const v = e.target.value === '' ? null : Number(e.target.value);
                                    if (v !== i.case_value_inr) updateInquiry(i.id, { case_value_inr: v as any });
                                  }}
                                />
                              </TableCell>
                              <TableCell className="flex gap-1">
                                {i.visitor_phone && <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${i.visitor_phone.replace(/[^0-9]/g, '')}`} target="_blank">WA</a></Button>}
                                {!i.is_read && <Button size="sm" variant="ghost" onClick={() => markRead(i.id)}>Read</Button>}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* PROFILE (lawyer table) */}
            <TabsContent value="profile">
              <Card>
                <CardHeader><CardTitle>Profile details</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {!lawyer ? <p className="text-sm text-muted-foreground">No linked lawyer record.</p> : (<>
                    <div className="grid md:grid-cols-2 gap-3">
                      <div><Label>Full name</Label><Input value={lawyer.name || ''} onChange={e => setLawyer({ ...lawyer, name: e.target.value })} /></div>
                      <div><Label>Consultation fee (₹)</Label><Input type="number" value={lawyer.consultation_fee || 0} onChange={e => setLawyer({ ...lawyer, consultation_fee: e.target.value })} /></div>
                      <div><Label>Phone</Label><Input value={lawyer.phone || ''} onChange={e => setLawyer({ ...lawyer, phone: e.target.value })} /></div>
                      <div><Label>WhatsApp</Label><Input value={lawyer.whatsapp || ''} onChange={e => setLawyer({ ...lawyer, whatsapp: e.target.value })} /></div>
                    </div>
                    <div>
                      <Label>Specializations (comma separated)</Label>
                      <Input
                        defaultValue={(lawyer.specializations || []).join(', ')}
                        onChange={e => setLawyer({ ...lawyer, _specsText: e.target.value })}
                        placeholder="Criminal, Property, Family"
                      />
                    </div>
                    <div><Label>Bio</Label><Textarea rows={5} value={lawyer.bio || ''} onChange={e => setLawyer({ ...lawyer, bio: e.target.value })} /></div>
                    <div><Label>Profile photo URL</Label><Input value={lawyer.profile_image || ''} onChange={e => setLawyer({ ...lawyer, profile_image: e.target.value })} placeholder="https://…" /></div>
                    <Button onClick={saveLawyer} disabled={savingLawyer}>{savingLawyer ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save profile'}</Button>
                  </>)}
                </CardContent>
              </Card>
            </TabsContent>

            {/* CUSTOMISE */}
            <TabsContent value="customise">
              <Card>
                <CardHeader><CardTitle>Customise your page</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Tagline (max 100)</Label><Input maxLength={100} value={profile.tagline || ''} onChange={e => setProfile({ ...profile, tagline: e.target.value })} placeholder="Criminal Law Specialist | Allahabad HC" /></div>
                  <div><Label>WhatsApp Number</Label><Input value={profile.whatsapp_number || ''} onChange={e => setProfile({ ...profile, whatsapp_number: e.target.value })} placeholder="+919876543210" /></div>
                  <div><Label>Office Address</Label><Textarea rows={2} value={profile.office_address || ''} onChange={e => setProfile({ ...profile, office_address: e.target.value })} /></div>
                  <div>
                    <Label>Accent colour</Label>
                    <div className="flex gap-2 mt-2">
                      {ACCENT_PRESETS.map(c => (
                        <button key={c} type="button" aria-label={c}
                          onClick={() => setProfile({ ...profile, custom_accent_color: c })}
                          className={`w-10 h-10 rounded-full border-2 ${profile.custom_accent_color === c ? 'border-foreground' : 'border-transparent'}`}
                          style={{ background: c }} />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div><Label>LinkedIn</Label><Input value={profile.social_links?.linkedin || ''} onChange={e => setProfile({ ...profile, social_links: { ...(profile.social_links || {}), linkedin: e.target.value } })} /></div>
                    <div><Label>Twitter</Label><Input value={profile.social_links?.twitter || ''} onChange={e => setProfile({ ...profile, social_links: { ...(profile.social_links || {}), twitter: e.target.value } })} /></div>
                    <div><Label>Facebook</Label><Input value={profile.social_links?.facebook || ''} onChange={e => setProfile({ ...profile, social_links: { ...(profile.social_links || {}), facebook: e.target.value } })} /></div>
                  </div>
                  <Button onClick={save} disabled={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}</Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* STATUS */}
            <TabsContent value="status">
              <Card>
                <CardHeader><CardTitle>Subdomain Status</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={profile.subdomain_status === 'active' ? 'default' : 'secondary'} className={
                      profile.subdomain_status === 'active' ? 'bg-green-600' :
                      profile.subdomain_status === 'suspended' ? 'bg-destructive' : 'bg-amber-500'
                    }>
                      {profile.subdomain_status === 'active' ? 'Live' : profile.subdomain_status === 'suspended' ? 'Suspended' : 'Pending Review'}
                    </Badge>
                    <Badge variant="outline">Plan: {profile.subdomain_plan}</Badge>
                  </div>
                  <div>
                    <Label>Live URL</Label>
                    <div className="flex gap-2 mt-1"><Input readOnly value={url} /><Button variant="outline" size="icon" onClick={() => copy(url)}><Copy className="w-4 h-4" /></Button></div>
                  </div>
                  <div>
                    <Label>Preview (path-based, works today)</Label>
                    <div className="flex gap-2 mt-1"><Input readOnly value={previewUrl} /><Button variant="outline" size="icon" asChild><a href={previewUrl} target="_blank"><ExternalLink className="w-4 h-4" /></a></Button></div>
                  </div>
                  <Button onClick={share} className="bg-[#25D366] hover:bg-[#1ebe5b] text-white"><Share2 className="w-4 h-4" />Share on WhatsApp</Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </PageLayout>
  );
};

export default MyWebPresence;
