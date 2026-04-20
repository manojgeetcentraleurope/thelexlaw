import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { ArrowLeft, BarChart3, Download, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type EventType =
  | 'chat_activation'
  | 'lawyer_card_shown'
  | 'lawyer_card_click'
  | 'mentorship_click'
  | 'firm_demo_click'
  | 'persona_switched'
  | 'chat_exported'
  | 'whatsapp_cta_shown'
  | 'whatsapp_cta_click';

interface AnalyticsRow {
  id: string;
  event_type: string;
  detected_area: string | null;   // we store persona here
  detected_location: string | null;
  user_query: string | null;
  created_at: string;
}

const RANGES = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
] as const;

const PERSONAS = ['client', 'lawyer', 'student', 'firm'] as const;

const EVENT_LABELS: Record<EventType, string> = {
  chat_activation: 'Chat activations',
  lawyer_card_shown: 'Lawyer cards shown',
  lawyer_card_click: 'Lawyer card clicks',
  mentorship_click: 'Mentor clicks',
  firm_demo_click: 'Firm demo clicks',
  persona_switched: 'Persona switches',
  chat_exported: 'Chat exports',
  whatsapp_cta_shown: 'WhatsApp shown',
  whatsapp_cta_click: 'WhatsApp clicks',
};

const KpiDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [rows, setRows] = useState<AnalyticsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState<'7' | '30' | '90'>('30');

  // Auth + admin check
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate('/admin'); return; }
      const { data: roles } = await supabase
        .from('user_roles').select('role').eq('user_id', session.user.id).eq('role', 'admin');
      if (!roles?.length) {
        toast({ title: 'Admin only', description: 'You need admin access to view KPIs.', variant: 'destructive' });
        navigate('/admin/dashboard');
        return;
      }
      setAuthorized(true);
    })();
  }, [navigate, toast]);

  const loadData = async () => {
    setLoading(true);
    const since = new Date(Date.now() - parseInt(days, 10) * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('chat_analytics')
      .select('id, event_type, detected_area, detected_location, user_query, created_at')
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(10000);
    if (error) {
      toast({ title: 'Failed to load analytics', description: error.message, variant: 'destructive' });
    } else {
      setRows(data ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (authorized) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authorized, days]);

  // Aggregations
  const totals = useMemo(() => {
    const t: Record<string, number> = {};
    rows.forEach(r => { t[r.event_type] = (t[r.event_type] ?? 0) + 1; });
    return t;
  }, [rows]);

  const byPersona = useMemo(() => {
    // persona -> event -> count
    const result: Record<string, Record<string, number>> = {};
    PERSONAS.forEach(p => { result[p] = {}; });
    result['unknown'] = {};
    rows.forEach(r => {
      const persona = (r.detected_area && (PERSONAS as readonly string[]).includes(r.detected_area))
        ? r.detected_area
        : 'unknown';
      result[persona][r.event_type] = (result[persona][r.event_type] ?? 0) + 1;
    });
    return result;
  }, [rows]);

  const ctr = (clicks: number, shown: number) =>
    shown > 0 ? `${((clicks / shown) * 100).toFixed(1)}%` : '—';

  const lawyerCtr = ctr(totals['lawyer_card_click'] ?? 0, totals['lawyer_card_shown'] ?? 0);
  const waCtr = ctr(totals['whatsapp_cta_click'] ?? 0, totals['whatsapp_cta_shown'] ?? 0);

  const dailySeries = useMemo(() => {
    // date -> { activation, lawyer_click, wa_click }
    const map = new Map<string, { date: string; activation: number; lawyerClick: number; waClick: number; export_: number }>();
    rows.forEach(r => {
      const date = r.created_at.slice(0, 10);
      const cur = map.get(date) ?? { date, activation: 0, lawyerClick: 0, waClick: 0, export_: 0 };
      if (r.event_type === 'chat_activation') cur.activation++;
      if (r.event_type === 'lawyer_card_click') cur.lawyerClick++;
      if (r.event_type === 'whatsapp_cta_click') cur.waClick++;
      if (r.event_type === 'chat_exported') cur.export_++;
      map.set(date, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
  }, [rows]);

  const exportCsv = () => {
    const header = ['date', 'event_type', 'persona', 'detail'];
    const lines = rows.map(r => [
      r.created_at,
      r.event_type,
      r.detected_area ?? '',
      (r.user_query ?? '').replace(/[\r\n,]/g, ' '),
    ].join(','));
    const csv = [header.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `kpis-${days}d-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  if (authorized === null) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Checking access…</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/admin/dashboard">
              <Button variant="ghost" size="icon" className="h-9 w-9"><ArrowLeft className="w-4 h-4" /></Button>
            </Link>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h1 className="font-serif font-bold text-lg">KPI Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={days} onValueChange={(v) => setDays(v as '7' | '30' | '90')}>
              <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                {RANGES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={!rows.length}>
              <Download className="w-4 h-4 mr-1.5" /> CSV
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Top metric tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricTile label="Activations" value={totals['chat_activation'] ?? 0} hint="Unique chat starters" />
          <MetricTile label="Lawyer card CTR" value={lawyerCtr} hint={`${totals['lawyer_card_click'] ?? 0} / ${totals['lawyer_card_shown'] ?? 0}`} />
          <MetricTile label="WhatsApp CTR" value={waCtr} hint={`${totals['whatsapp_cta_click'] ?? 0} / ${totals['whatsapp_cta_shown'] ?? 0}`} />
          <MetricTile label="PDF exports" value={totals['chat_exported'] ?? 0} hint="Transcripts downloaded" />
        </div>

        <Tabs defaultValue="persona">
          <TabsList>
            <TabsTrigger value="persona">By persona</TabsTrigger>
            <TabsTrigger value="daily">Daily trend</TabsTrigger>
            <TabsTrigger value="raw">Raw events</TabsTrigger>
          </TabsList>

          <TabsContent value="persona" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Events by persona</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      {PERSONAS.map(p => <TableHead key={p} className="capitalize text-right">{p}</TableHead>)}
                      <TableHead className="text-right">Unknown</TableHead>
                      <TableHead className="text-right font-semibold">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(Object.keys(EVENT_LABELS) as EventType[]).map(evt => {
                      const total = (totals[evt] ?? 0);
                      return (
                        <TableRow key={evt}>
                          <TableCell className="font-medium">{EVENT_LABELS[evt]}</TableCell>
                          {PERSONAS.map(p => (
                            <TableCell key={p} className="text-right tabular-nums">
                              {byPersona[p]?.[evt] ?? 0}
                            </TableCell>
                          ))}
                          <TableCell className="text-right tabular-nums text-muted-foreground">
                            {byPersona['unknown']?.[evt] ?? 0}
                          </TableCell>
                          <TableCell className="text-right tabular-nums font-semibold">{total}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="daily" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Daily key conversions</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Activations</TableHead>
                      <TableHead className="text-right">Lawyer clicks</TableHead>
                      <TableHead className="text-right">WhatsApp clicks</TableHead>
                      <TableHead className="text-right">Exports</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dailySeries.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">No events in range.</TableCell></TableRow>
                    )}
                    {dailySeries.map(d => (
                      <TableRow key={d.date}>
                        <TableCell className="font-mono text-xs">{d.date}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.activation}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.lawyerClick}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.waClick}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.export_}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="raw" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Recent events ({rows.length})</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Time</TableHead>
                      <TableHead>Event</TableHead>
                      <TableHead>Persona</TableHead>
                      <TableHead>Detail</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.slice(0, 200).map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="font-mono text-xs whitespace-nowrap">
                          {new Date(r.created_at).toLocaleString()}
                        </TableCell>
                        <TableCell>{r.event_type}</TableCell>
                        <TableCell className="capitalize">{r.detected_area ?? '—'}</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[300px] truncate">
                          {r.user_query ?? r.detected_location ?? '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

const MetricTile = ({ label, value, hint }: { label: string; value: string | number; hint?: string }) => (
  <Card>
    <CardContent className="p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-serif text-3xl font-bold mt-1 tabular-nums">{value}</p>
      {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
    </CardContent>
  </Card>
);

export default KpiDashboard;
