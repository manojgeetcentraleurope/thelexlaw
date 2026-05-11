import { useEffect, useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ExternalLink, Loader2, Check, Pause, Trash2 } from 'lucide-react';
import { SUBDOMAIN_ROOT } from '@/lib/slug';

const SubdomainsAdmin = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('lawyer_profiles')
      .select('*, lawyer:lawyers(name,city), registration:lawyer_registrations(name,city)')
      .order('created_at', { ascending: false });
    setRows(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const update = async (id: string, patch: any) => {
    const { error } = await supabase.from('lawyer_profiles').update(patch).eq('id', id);
    if (error) { toast({ title: 'Failed', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Updated' });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this subdomain claim?')) return;
    await supabase.from('lawyer_profiles').delete().eq('id', id);
    toast({ title: 'Deleted' });
    load();
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="font-serif text-3xl font-bold text-foreground mb-6">Subdomain Management</h1>
        <Card>
          <CardContent className="pt-6">
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lawyer</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>URL</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Claimed</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map(r => {
                    const name = r.lawyer?.name || r.registration?.name || '—';
                    return (
                      <TableRow key={r.id}>
                        <TableCell>{name}</TableCell>
                        <TableCell className="font-mono text-xs">{r.slug}</TableCell>
                        <TableCell>
                          <a href={`/p/${r.slug}`} target="_blank" className="text-primary inline-flex items-center gap-1 text-xs">
                            {r.slug}.{SUBDOMAIN_ROOT} <ExternalLink className="w-3 h-3" />
                          </a>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            r.subdomain_status === 'active' ? 'bg-green-600' :
                            r.subdomain_status === 'suspended' ? 'bg-destructive' : 'bg-amber-500'
                          }>{r.subdomain_status}</Badge>
                        </TableCell>
                        <TableCell>{r.subdomain_plan}</TableCell>
                        <TableCell className="text-xs">{new Date(r.subdomain_claimed_at || r.created_at).toLocaleDateString()}</TableCell>
                        <TableCell className="flex gap-1">
                          {r.subdomain_status !== 'active' && (
                            <Button size="sm" variant="outline" onClick={() => update(r.id, { subdomain_status: 'active', approved_at: new Date().toISOString() })}>
                              <Check className="w-3 h-3" />Approve
                            </Button>
                          )}
                          {r.subdomain_status === 'active' && (
                            <Button size="sm" variant="outline" onClick={() => update(r.id, { subdomain_status: 'suspended' })}>
                              <Pause className="w-3 h-3" />Suspend
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => remove(r.id)}>
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {rows.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">No subdomain claims yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
};

export default SubdomainsAdmin;
