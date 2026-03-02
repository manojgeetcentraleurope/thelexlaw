import { useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const Contact = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'General Query', message: '' });

  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast({ title: 'Error', description: 'Please fill in all required fields.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from('contacts').insert({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        subject: form.subject,
        message: form.message.trim(),
      } as any);
      if (error) throw error;
      toast({ title: 'Message Sent!', description: 'We will get back to you within 24 hours.' });
      setForm({ name: '', email: '', phone: '', subject: 'General Query', message: '' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to send. Please try again.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-8">
          Contact <span className="text-secondary">Us</span>
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <form onSubmit={handleSubmit} className="legal-card space-y-4">
            <div><Label>Name *</Label><Input value={form.name} onChange={e => update('name', e.target.value)} /></div>
            <div><Label>Email *</Label><Input type="email" value={form.email} onChange={e => update('email', e.target.value)} /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+91..." /></div>
            <div>
              <Label>Subject</Label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.subject} onChange={e => update('subject', e.target.value)}>
                <option>General Query</option><option>Lawyer Registration</option><option>Partnership</option><option>Bug Report</option><option>Other</option>
              </select>
            </div>
            <div><Label>Message *</Label><Textarea value={form.message} onChange={e => update('message', e.target.value)} rows={5} /></div>
            <Button type="submit" disabled={loading} className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
              {loading ? 'Sending...' : 'Send Message'}
            </Button>
          </form>

          <div className="space-y-6">
            <div className="legal-card">
              <h3 className="font-serif font-bold text-foreground mb-4">Direct Contact</h3>
              <div className="space-y-3 text-sm">
                <p>📧 <strong>Email:</strong> contact@thelexlaw.com</p>
                <p>📱 <strong>WhatsApp:</strong> <a href="https://wa.me/919910508972" className="text-secondary hover:underline">+91 99105 08972</a></p>
                <p>📍 <strong>Location:</strong> New Delhi, India</p>
              </div>
            </div>
            <div className="legal-card">
              <h3 className="font-serif font-bold text-foreground mb-4">Working Hours</h3>
              <p className="text-sm text-muted-foreground">Monday - Saturday, 10:00 AM - 6:00 PM IST</p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Contact;
