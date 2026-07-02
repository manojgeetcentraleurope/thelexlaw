import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Inbox, Phone, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface Lead {
  id: string;
  requester_name: string;
  requester_phone: string;
  requester_email: string | null;
  issue_summary: string;
  legal_area: string | null;
  city: string | null;
  status: string;
  created_at: string;
}

const STATUSES = ['new', 'contacted', 'converted', 'closed'] as const;

export const LawyerLeadsPanel = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('lawyer_leads')
      .select('id, requester_name, requester_phone, requester_email, issue_summary, legal_area, city, status, created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) {
      toast({ title: 'Failed to load leads', description: error.message, variant: 'destructive' });
    } else {
      setLeads(data as Lead[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('lawyer_leads')
      .update({ status, contacted_at: status === 'contacted' ? new Date().toISOString() : undefined })
      .eq('id', id);
    if (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
      return;
    }
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  return (
    <Card className="mt-8 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Inbox className="w-5 h-5 text-primary" />
          <h3 className="font-serif text-xl font-bold">Client Leads</h3>
          {!loading && (
            <Badge variant="secondary" className="ml-1">
              {leads.filter((l) => l.status === 'new').length} new
            </Badge>
          )}
        </div>
        <Button size="sm" variant="ghost" onClick={load} disabled={loading}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="py-8 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : leads.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">
          No leads yet. Verified profiles receive callback requests from the AI chat.
        </p>
      ) : (
        <div className="space-y-3">
          {leads.map((l) => (
            <div key={l.id} className="border border-border rounded-lg p-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground">{l.requester_name}</span>
                    <Badge variant={l.status === 'new' ? 'default' : 'outline'} className="capitalize">
                      {l.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(l.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {[l.legal_area, l.city].filter(Boolean).join(' · ') || '—'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <a href={`tel:${l.requester_phone}`}>
                    <Button size="sm" variant="outline" className="gap-1">
                      <Phone className="w-3.5 h-3.5" /> Call
                    </Button>
                  </a>
                  <a
                    href={`https://wa.me/${l.requester_phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button size="sm" className="gap-1 bg-green-600 hover:bg-green-700 text-white">
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </Button>
                  </a>
                </div>
              </div>
              <p className="text-sm text-foreground/80 mt-2 whitespace-pre-wrap">{l.issue_summary}</p>
              <div className="flex gap-1.5 mt-3 flex-wrap">
                {STATUSES.map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={s === l.status ? 'default' : 'ghost'}
                    className="h-7 px-2 text-xs capitalize"
                    onClick={() => updateStatus(l.id, s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
