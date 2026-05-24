import { useEffect, useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Copy, Share2, ExternalLink, Loader2, Search } from 'lucide-react';
import { SUBDOMAIN_ROOT } from '@/lib/slug';

const ACCENT_PRESETS = ['#1a365d', '#7c2d12', '#064e3b', '#581c87', '#0f172a', '#9a3412'];

const MyWebPresence = () => {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async (slug: string) => {
    setLoading(true);
    const { data } = await supabase.from('lawyer_profiles').select('*, lawyer:lawyers(name,phone,whatsapp)').eq('slug', slug).maybeSingle();
    setProfile(data);
    if (data) {
      const { data: inq } = await supabase.from('subdomain_inquiries').select('*').eq('lawyer_profile_id', data.id).order('created_at', { ascending: false });
      setInquiries(inq || []);
    } else {
      setInquiries([]);
    }
    setLoading(false);
  };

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
    toast({ title: 'Saved', description: 'Your profile is updated.' });
  };

  const url = profile ? `https://${profile.slug}.${SUBDOMAIN_ROOT}` : '';
  const previewUrl = profile ? `${window.location.origin}/p/${profile.slug}` : '';

  const copy = (s: string) => { navigator.clipboard.writeText(s); toast({ title: 'Copied' }); };
  const share = () => { const txt = `Check out my legal profile: ${url}`; window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank'); };

  const markRead = async (id: string) => {
    await supabase.from('subdomain_inquiries').update({ is_read: true, read_at: new Date().toISOString() }).eq('id', id);
    setInquiries(prev => prev.map(i => i.id === id ? { ...i, is_read: true } : i));
  };

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="font-serif text-3xl font-bold text-foreground mb-2">My Web Presence</h1>
        <p className="text-muted-foreground mb-6">Manage your white-label subdomain at {SUBDOMAIN_ROOT}.</p>

        {/* Lookup */}
        <Card className="mb-6">
          <CardContent className="pt-6 flex gap-2">
            <Input placeholder="Enter your slug (e.g. adv-rajesh-kumar)" value={search} onChange={e => setSearch(e.target.value.toLowerCase())} />
            <Button onClick={() => load(search.trim())} disabled={!search.trim() || loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Load
            </Button>
          </CardContent>
        </Card>

        {profile && (
          <Tabs defaultValue="status">
            <TabsList>
              <TabsTrigger value="status">Status</TabsTrigger>
              <TabsTrigger value="customise">Customise</TabsTrigger>
              <TabsTrigger value="inbox">Inbox ({inquiries.filter(i => !i.is_read).length})</TabsTrigger>
            </TabsList>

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

            <TabsContent value="inbox">
              <Card>
                <CardHeader><CardTitle>Inquiries</CardTitle></CardHeader>
                <CardContent>
                  {inquiries.length === 0 ? <p className="text-muted-foreground text-sm">No inquiries yet.</p> : (
                    <Table>
                      <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Visitor</TableHead><TableHead>Contact</TableHead><TableHead>Message</TableHead><TableHead /></TableRow></TableHeader>
                      <TableBody>
                        {inquiries.map(i => (
                          <TableRow key={i.id} className={i.is_read ? 'opacity-60' : ''}>
                            <TableCell className="text-xs">{new Date(i.created_at).toLocaleDateString()}</TableCell>
                            <TableCell>{i.visitor_name}</TableCell>
                            <TableCell className="text-xs">{i.visitor_phone || i.visitor_email || '—'}</TableCell>
                            <TableCell className="max-w-xs truncate">{i.inquiry_text}</TableCell>
                            <TableCell className="flex gap-1">
                              {i.visitor_phone && <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${i.visitor_phone.replace(/[^0-9]/g, '')}`} target="_blank">Reply</a></Button>}
                              {!i.is_read && <Button size="sm" variant="ghost" onClick={() => markRead(i.id)}>Mark read</Button>}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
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
