import { useState } from 'react';
import { z } from 'zod';
import { Loader2, PhoneCall } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import type { Lawyer } from '@/lib/lawyerService';
import { logKpiEvent } from '@/lib/kpi';

interface Props {
  lawyer: Lawyer;
  userQuery?: string;
  legalArea?: string;
  city?: string;
  trigger?: React.ReactNode;
}

const schema = z.object({
  name: z.string().trim().min(2, 'Name required').max(80),
  phone: z.string().trim().regex(/^[+0-9\s-]{7,15}$/, 'Valid phone required'),
  email: z.string().trim().email().max(120).optional().or(z.literal('')),
  issue: z.string().trim().min(10, 'Please add a brief description').max(600),
});

export const RequestCallbackDialog = ({ lawyer, userQuery, legalArea, city, trigger }: Props) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    issue: userQuery ? `Regarding: ${userQuery.slice(0, 300)}` : '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      toast({ title: 'Check the form', description: first, variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const { data: inserted, error } = await supabase
        .from('lawyer_leads')
        .insert({
          lawyer_id: lawyer.id,
          requester_name: parsed.data.name,
          requester_phone: parsed.data.phone,
          requester_email: parsed.data.email || null,
          issue_summary: parsed.data.issue,
          source_query: userQuery ?? null,
          legal_area: legalArea ?? null,
          city: city ?? null,
        })
        .select('id')
        .single();
      if (error) throw error;

      // Fire-and-forget lawyer notification
      supabase.functions
        .invoke('notify-lawyer-lead', { body: { lead_id: inserted.id } })
        .catch((err) => console.warn('notify-lawyer-lead failed', err));

      logKpiEvent('lawyer_lead_submitted', {
        lawyerId: lawyer.id,
        legalArea,
        location: city,
      });

      toast({
        title: 'Callback requested',
        description: `${lawyer.name.split(' ')[0]} will reach out shortly.`,
      });
      setOpen(false);
      setForm({ name: '', phone: '', email: '', issue: '' });
    } catch (err) {
      console.error(err);
      toast({
        title: 'Could not submit',
        description: (err as Error).message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm" variant="outline" className="gap-1">
            <PhoneCall className="w-3.5 h-3.5" />
            Request Callback
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request a callback from {lawyer.name}</DialogTitle>
          <DialogDescription>
            Share a few details — the lawyer will contact you directly. Free to submit.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label htmlFor="cb-name">Your name</Label>
            <Input
              id="cb-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              maxLength={80}
              required
            />
          </div>
          <div>
            <Label htmlFor="cb-phone">Phone / WhatsApp</Label>
            <Input
              id="cb-phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+91 98xxx xxxxx"
              inputMode="tel"
              maxLength={15}
              required
            />
          </div>
          <div>
            <Label htmlFor="cb-email">Email (optional)</Label>
            <Input
              id="cb-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              maxLength={120}
            />
          </div>
          <div>
            <Label htmlFor="cb-issue">Brief description of your issue</Label>
            <Textarea
              id="cb-issue"
              value={form.issue}
              onChange={(e) => setForm((f) => ({ ...f, issue: e.target.value }))}
              rows={3}
              maxLength={600}
              required
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
