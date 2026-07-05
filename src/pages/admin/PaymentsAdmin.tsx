import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CheckCircle2, XCircle, RefreshCw, Copy } from 'lucide-react';
import { formatINR, UPI_VPA } from '@/lib/payments';
import { useNavigate } from 'react-router-dom';

interface PaymentRow {
  id: string;
  product_slug: string;
  product_type: string;
  amount_paise: number;
  method: string;
  status: string;
  upi_utr: string | null;
  payer_email: string | null;
  payer_phone: string | null;
  payer_name: string | null;
  lawyer_id: string | null;
  notes: string | null;
  created_at: string;
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  submitted: 'secondary',
  verified: 'default',
  failed: 'destructive',
  refunded: 'destructive',
  cancelled: 'outline',
};

export default function PaymentsAdmin() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [filter, setFilter] = useState('');

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/admin/auth');
      return false;
    }
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id);
    const isAdmin = roles?.some((r) => r.role === 'admin');
    if (!isAdmin) {
      toast({ title: 'Access denied', variant: 'destructive' });
      navigate('/');
      return false;
    }
    return true;
  };

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) {
      toast({ title: 'Error loading', description: error.message, variant: 'destructive' });
    } else {
      setPayments((data ?? []) as PaymentRow[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    (async () => {
      const ok = await checkAuth();
      setAuthorized(ok);
      if (ok) await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verify = async (p: PaymentRow) => {
    // Idempotency: never re-run activation on an already-verified payment.
    if (p.status === 'verified') {
      toast({ title: 'Already verified', description: 'No changes made.' });
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase
      .from('payments')
      .update({ status: 'verified', verified_by: user?.id, verified_at: new Date().toISOString() })
      .eq('id', p.id)
      .neq('status', 'verified'); // race guard
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    // Auto-activate lawyer premium
    if (p.lawyer_id && p.product_type.startsWith('lawyer_premium')) {
      const days = p.product_type === 'lawyer_premium_yearly' ? 365 : 30;
      const start = new Date();
      const end = new Date(start.getTime() + days * 86400_000);
      const { error: lErr } = await supabase
        .from('lawyers')
        .update({
          is_premium: true,
          premium_plan: p.product_type,
          premium_start_date: start.toISOString().slice(0, 10),
          premium_end_date: end.toISOString().slice(0, 10),
        })
        .eq('id', p.lawyer_id);
      if (lErr) {
        toast({
          title: 'Premium activation FAILED',
          description: `Payment marked verified but lawyer premium was NOT flipped: ${lErr.message}. Investigate immediately.`,
          variant: 'destructive',
        });
      }
    } else if (p.product_type.startsWith('lawyer_premium') && !p.lawyer_id) {
      toast({
        title: 'Warning — no lawyer linked',
        description: 'This premium payment has no lawyer_id. Premium was NOT activated. Link manually.',
        variant: 'destructive',
      });
    }

    // Notify payer (fire-and-forget)
    supabase.functions
      .invoke('notify-payment-status', { body: { payment_id: p.id, outcome: 'verified' } })
      .catch((e) => console.warn('notify-payment-status failed', e));

    toast({ title: 'Verified', description: `${formatINR(p.amount_paise)} marked verified.` });
    load();
  };

  const reject = async (p: PaymentRow) => {
    const reason = prompt('Reason for rejection?') || 'Verification failed';
    const { error } = await supabase
      .from('payments')
      .update({ status: 'failed', notes: reason })
      .eq('id', p.id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }
    supabase.functions
      .invoke('notify-payment-status', { body: { payment_id: p.id, outcome: 'failed', reason } })
      .catch((e) => console.warn('notify-payment-status failed', e));
    toast({ title: 'Marked failed' });
    load();
  };

  const filtered = payments.filter((p) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      p.upi_utr?.toLowerCase().includes(q) ||
      p.payer_email?.toLowerCase().includes(q) ||
      p.payer_phone?.toLowerCase().includes(q) ||
      p.payer_name?.toLowerCase().includes(q) ||
      p.id.includes(q)
    );
  });

  const submitted = filtered.filter((p) => p.status === 'submitted');
  const verified = filtered.filter((p) => p.status === 'verified');
  const all = filtered;

  if (!authorized) return null;

  const Row = ({ p, showActions = false }: { p: PaymentRow; showActions?: boolean }) => (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={STATUS_VARIANTS[p.status] ?? 'outline'}>{p.status}</Badge>
            <Badge variant="outline" className="text-[10px]">{p.method.toUpperCase()}</Badge>
            <span className="font-serif font-bold text-lg">{formatINR(p.amount_paise)}</span>
            <span className="text-xs text-muted-foreground">{p.product_slug}</span>
          </div>
          <p className="text-sm">
            {p.payer_name || '—'} · {p.payer_email || '—'} · {p.payer_phone || '—'}
          </p>
          {p.upi_utr && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">UTR:</span>
              <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{p.upi_utr}</code>
              <button
                onClick={() => navigator.clipboard.writeText(p.upi_utr ?? '')}
                className="text-muted-foreground hover:text-foreground"
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
          )}
          {p.notes && <p className="text-xs text-destructive">Note: {p.notes}</p>}
          <p className="text-[11px] text-muted-foreground">
            {new Date(p.created_at).toLocaleString('en-IN')} · id {p.id.slice(0, 8)}
          </p>
        </div>
        {showActions && (
          <div className="flex gap-2 shrink-0">
            <Button size="sm" variant="default" onClick={() => verify(p)}>
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Verify
            </Button>
            <Button size="sm" variant="outline" onClick={() => reject(p)}>
              <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
            </Button>
          </div>
        )}
      </div>
    </Card>
  );

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-6">
          <div>
            <h1 className="font-serif text-3xl font-bold">Payments</h1>
            <p className="text-sm text-muted-foreground">
              Verify UPI transfers to <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{UPI_VPA}</code>
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-1" />}
            Refresh
          </Button>
        </div>

        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search UTR, email, phone, name, id…"
          className="mb-4"
        />

        <Tabs defaultValue="submitted">
          <TabsList>
            <TabsTrigger value="submitted">
              Awaiting verification ({submitted.length})
            </TabsTrigger>
            <TabsTrigger value="verified">Verified ({verified.length})</TabsTrigger>
            <TabsTrigger value="all">All ({all.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="submitted" className="space-y-3 mt-4">
            {submitted.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Nothing to verify.</p>
            ) : (
              submitted.map((p) => <Row key={p.id} p={p} showActions />)
            )}
          </TabsContent>
          <TabsContent value="verified" className="space-y-3 mt-4">
            {verified.map((p) => <Row key={p.id} p={p} />)}
          </TabsContent>
          <TabsContent value="all" className="space-y-3 mt-4">
            {all.map((p) => <Row key={p.id} p={p} showActions={p.status === 'submitted'} />)}
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
}
