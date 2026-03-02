import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Scale, ArrowLeft, Mail, CheckCircle, Clock, XCircle, MessageSquare } from 'lucide-react';

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  new: { label: 'New', color: 'bg-blue-100 text-blue-800', icon: Clock },
  replied: { label: 'Replied', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  closed: { label: 'Closed', color: 'bg-muted text-muted-foreground', icon: XCircle },
};

const ContactsList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate('/admin'); return; }
      
      const { data: roles } = await supabase.from('user_roles').select('role')
        .eq('user_id', session.user.id).in('role', ['admin']);
      if (!roles?.length) { navigate('/admin'); return; }

      const { data } = await supabase.from('contacts').select('*').order('created_at', { ascending: false });
      if (data) setContacts(data);
      setLoading(false);
    };
    load();
  }, [navigate]);

  const updateStatus = async (id: string, status: string) => {
    const updates: any = { status };
    if (status === 'replied') updates.replied_at = new Date().toISOString();
    if (notesMap[id]) updates.admin_notes = notesMap[id];

    const { error } = await supabase.from('contacts').update(updates).eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      setContacts(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
      toast({ title: 'Updated', description: `Contact marked as ${status}` });
    }
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <Scale className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="font-serif font-bold">Contact Submissions</h1>
          </div>
          <Link to="/admin/dashboard"><Button variant="outline" size="sm"><ArrowLeft className="w-4 h-4 mr-2" />Dashboard</Button></Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        {contacts.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-muted-foreground">No contact submissions yet.</CardContent></Card>
        ) : contacts.map(contact => {
          const statusInfo = STATUS_MAP[contact.status] || STATUS_MAP.new;
          const StatusIcon = statusInfo.icon;
          return (
            <Card key={contact.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{contact.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{contact.email} {contact.phone && `• ${contact.phone}`}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className={statusInfo.color}><StatusIcon className="w-3 h-3 mr-1" />{statusInfo.label}</Badge>
                    <span className="text-xs text-muted-foreground">{new Date(contact.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">Subject: {contact.subject}</p>
                  <p className="text-sm bg-muted/50 rounded-lg p-3">{contact.message}</p>
                </div>

                {contact.admin_notes && (
                  <div className="text-sm bg-secondary/10 rounded-lg p-3">
                    <p className="text-xs font-medium text-secondary mb-1">Admin Notes:</p>
                    {contact.admin_notes}
                  </div>
                )}

                {expandedId === contact.id ? (
                  <div className="space-y-2">
                    <Textarea
                      placeholder="Add admin notes..."
                      value={notesMap[contact.id] || contact.admin_notes || ''}
                      onChange={e => setNotesMap(prev => ({ ...prev, [contact.id]: e.target.value }))}
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => updateStatus(contact.id, 'replied')}>Mark Replied</Button>
                      <Button size="sm" variant="outline" onClick={() => updateStatus(contact.id, 'closed')}>Close</Button>
                      <Button size="sm" variant="ghost" onClick={() => setExpandedId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setExpandedId(contact.id)}>
                      <MessageSquare className="w-3 h-3 mr-1" /> Respond
                    </Button>
                    <a href={`mailto:${contact.email}?subject=Re: ${contact.subject}`}>
                      <Button size="sm" variant="outline"><Mail className="w-3 h-3 mr-1" /> Email</Button>
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default ContactsList;
