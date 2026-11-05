import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { formatLawyerName } from '@/lib/lawyerService';
import { Phone, MessageCircle, MapPin, Scale, Briefcase, Languages, Award, FileText, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import SubdomainNotFound from './SubdomainNotFound';
import { trackSubdomainEvent } from '@/lib/subdomainTracking';

interface ProfileData {
  id: string;
  slug: string;
  custom_accent_color: string;
  tagline: string | null;
  whatsapp_number: string | null;
  office_address: string | null;
  social_links: any;
  hero_image_url: string | null;
  logo_url: string | null;
  lawyer: {
    id: string;
    name: string;
    bio: string | null;
    city: string;
    state: string;
    phone: string | null;
    whatsapp: string | null;
    profile_image: string | null;
    specializations: string[];
    languages: string[];
    experience_years: number;
    bar_council_id: string | null;
    state_bar_council: string | null;
    consultation_fee: number;
    office_address: string | null;
  } | null;
}

const PRACTICE_ICONS: Record<string, string> = {
  Criminal: '⚖️', Property: '🏠', Family: '👨‍👩‍👧', Civil: '📜',
  Corporate: '🏢', Tax: '💰', Labour: '👷', Cyber: '💻', Constitutional: '📖',
};

const Section = ({ id, children, className = '' }: any) => (
  <section id={id} className={`py-12 md:py-20 px-4 ${className}`}>
    <div className="max-w-5xl mx-auto">{children}</div>
  </section>
);

const LawyerSubdomainPage = ({ slug }: { slug: string }) => {
  const { toast } = useToast();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('lawyer_profiles')
        .select('*, lawyer:lawyers(*)')
        .eq('slug', slug)
        .eq('subdomain_status', 'active')
        .maybeSingle();
      setProfile(data as any);
      setLoading(false);
      if (data?.id) trackSubdomainEvent(slug, data.id, 'profile_view');
    })();
  }, [slug]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#fafaf8]"><Loader2 className="w-8 h-8 animate-spin text-[#1a365d]" /></div>;
  }
  if (!profile || !profile.lawyer) return <SubdomainNotFound slug={slug} />;

  const accent = profile.custom_accent_color || '#1a365d';
  const l = profile.lawyer;
  const wa = (profile.whatsapp_number || l.whatsapp || l.phone || '').replace(/[^0-9]/g, '');
  const phone = l.phone || profile.whatsapp_number || '';
  const address = profile.office_address || l.office_address;

  const submitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !(form.phone || form.email) || !form.message.trim()) {
      toast({ title: 'Missing info', description: 'Please fill name, contact and message.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    // Visitors cannot read inquiries back, so generate the id here instead of selecting it.
    const inquiryId = crypto.randomUUID();
    const { error } = await supabase.from('subdomain_inquiries').insert({
      id: inquiryId,
      lawyer_profile_id: profile.id,
      lawyer_id: l.id,
      slug,
      visitor_name: form.name.trim(),
      visitor_phone: form.phone.trim() || null,
      visitor_email: form.email.trim() || null,
      inquiry_text: form.message.trim(),
    }).select('id').single();
    if (error) { setSubmitting(false); toast({ title: 'Failed', description: error.message, variant: 'destructive' }); return; }
    // Fire-and-forget notifications (lawyer email + client confirmation)
    supabase.functions.invoke('notify-subdomain-inquiry', { body: { inquiry_id: inserted.id } }).catch(() => {});
    setSubmitting(false);
    toast({ title: 'Inquiry received', description: `${formatLawyerName(l.name)} will contact you within 2 hours. Check your email for confirmation.` });
    setForm({ name: '', phone: '', email: '', message: '' });
  };

  const initials = l.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  const waMsg = encodeURIComponent(`Hi ${l.name}, I found you on TheLexLaw and would like to discuss a legal matter.`);

  return (
    <div className="min-h-screen bg-[#fafaf8]" style={{ fontFamily: 'Georgia, "Playfair Display", serif' }}>
      <Helmet>
        <title>{l.name} — Advocate, {l.city} | {profile.tagline || l.specializations?.[0] || 'Legal Services'}</title>
        <meta name="description" content={profile.tagline || l.bio?.slice(0, 155) || `${l.name}, advocate based in ${l.city}, specializing in ${(l.specializations || []).slice(0, 3).join(', ')}.`} />
        <link rel="canonical" href={`https://${slug}.thelexlaw.com`} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org', '@type': 'Attorney', name: l.name,
            description: l.bio, telephone: phone,
            address: address ? { '@type': 'PostalAddress', streetAddress: address, addressLocality: l.city, addressRegion: l.state, addressCountry: 'IN' } : undefined,
            knowsAbout: l.specializations, knowsLanguage: l.languages,
            url: `https://${slug}.thelexlaw.com`,
          })}
        </script>
      </Helmet>

      {/* NAV */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2">
            {profile.logo_url ? (
              <img src={profile.logo_url} alt={l.name} className="w-9 h-9 rounded object-cover" />
            ) : (
              <div className="w-9 h-9 rounded flex items-center justify-center text-white font-bold text-sm" style={{ background: accent }}>{initials}</div>
            )}
            <span className="font-bold text-foreground text-sm md:text-base">{l.name}</span>
          </a>
          <nav className="hidden md:flex items-center gap-6 text-sm" style={{ fontFamily: 'system-ui, sans-serif' }}>
            <a href="#home" className="text-foreground/70 hover:text-foreground">Home</a>
            <a href="#about" className="text-foreground/70 hover:text-foreground">About</a>
            <a href="#areas" className="text-foreground/70 hover:text-foreground">Practice Areas</a>
            <a href="#contact" className="text-foreground/70 hover:text-foreground">Contact</a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <Section id="home" className="pt-10 md:pt-16">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            {l.state_bar_council && (
              <Badge className="mb-4 text-white" style={{ background: accent }}>
                <Award className="w-3 h-3 mr-1" /> {l.state_bar_council}
              </Badge>
            )}
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3 leading-tight">{l.name}</h1>
            <p className="text-xl md:text-2xl mb-4" style={{ color: accent }}>
              {profile.tagline || l.specializations?.[0] || 'Advocate'}
            </p>
            {l.bio && <p className="text-foreground/80 text-base mb-6 line-clamp-3" style={{ fontFamily: 'system-ui, sans-serif' }}>{l.bio}</p>}
            <div className="flex flex-wrap gap-3" style={{ fontFamily: 'system-ui, sans-serif' }}>
              <Button size="lg" className="text-white" style={{ background: accent }} onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>
                Book a Consultation
              </Button>
              {wa && (
                <Button asChild size="lg" className="bg-[#25D366] hover:bg-[#1ebe5b] text-white">
                  <a href={`https://wa.me/${wa}?text=${waMsg}`} target="_blank" rel="noreferrer" onClick={() => trackSubdomainEvent(slug, profile.id, 'whatsapp_click')}>
                    <MessageCircle className="w-4 h-4" /> WhatsApp Me
                  </a>
                </Button>
              )}
            </div>
          </div>
          <div className="order-first md:order-last flex justify-center">
            {l.profile_image || profile.hero_image_url ? (
              <img src={profile.hero_image_url || l.profile_image!} alt={l.name} className="w-56 h-56 md:w-72 md:h-72 rounded-full object-cover shadow-xl border-4 border-white" />
            ) : (
              <div className="w-56 h-56 md:w-72 md:h-72 rounded-full flex items-center justify-center text-white text-7xl font-bold shadow-xl" style={{ background: accent }}>{initials}</div>
            )}
          </div>
        </div>
      </Section>

      {/* ABOUT + STATS */}
      <Section id="about" className="bg-white border-y">
        <h2 className="font-serif text-3xl font-bold text-foreground mb-6">About</h2>
        <p className="text-foreground/80 leading-relaxed mb-8" style={{ fontFamily: 'system-ui, sans-serif' }}>{l.bio || `${l.name} is a practicing advocate based in ${l.city}, ${l.state}.`}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" style={{ fontFamily: 'system-ui, sans-serif' }}>
          {[
            { icon: <Briefcase className="w-5 h-5" />, label: 'Years Experience', value: l.experience_years || '—' },
            { icon: <Languages className="w-5 h-5" />, label: 'Languages', value: (l.languages || []).join(', ') || '—' },
            { icon: <Scale className="w-5 h-5" />, label: 'Bar Council', value: l.bar_council_id ? `••••${l.bar_council_id.slice(-4)}` : '—' },
            { icon: <FileText className="w-5 h-5" />, label: 'Consultation', value: l.consultation_fee ? `₹${l.consultation_fee}` : '—' },
          ].map((s, i) => (
            <Card key={i}><CardContent className="pt-5">
              <div className="flex items-center gap-2 mb-1" style={{ color: accent }}>{s.icon}<span className="text-xs uppercase tracking-wide">{s.label}</span></div>
              <div className="text-lg font-semibold text-foreground">{s.value}</div>
            </CardContent></Card>
          ))}
        </div>
      </Section>

      {/* PRACTICE AREAS */}
      {l.specializations && l.specializations.length > 0 && (
        <Section id="areas">
          <h2 className="font-serif text-3xl font-bold text-foreground mb-8 text-center">Practice Areas</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4" style={{ fontFamily: 'system-ui, sans-serif' }}>
            {l.specializations.map(s => {
              const key = Object.keys(PRACTICE_ICONS).find(k => s.toLowerCase().includes(k.toLowerCase()));
              return (
                <Card key={s} className="text-center hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="text-3xl mb-2">{key ? PRACTICE_ICONS[key] : '⚖️'}</div>
                    <div className="font-medium text-sm text-foreground">{s}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Section>
      )}

      {/* FREE TOOL TEASER */}
      <Section className="bg-white border-y">
        <Card className="border-2" style={{ borderColor: accent + '30' }}>
          <CardContent className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4" style={{ fontFamily: 'system-ui, sans-serif' }}>
            <div>
              <div className="text-xs uppercase tracking-wide mb-1" style={{ color: accent }}>Free Tool</div>
              <h3 className="font-serif text-xl font-bold text-foreground">Generate a Cheque Bounce Notice</h3>
              <p className="text-sm text-muted-foreground">Powered by TheLexLaw — draft a Section 138 NI Act notice in minutes.</p>
            </div>
            <Button asChild className="text-white" style={{ background: accent }}>
              <a href="https://thelexlaw.com/tools/cheque-bounce-notice" target="_blank" rel="noreferrer">Try Now</a>
            </Button>
          </CardContent>
        </Card>
      </Section>

      {/* CONTACT */}
      <Section id="contact">
        <h2 className="font-serif text-3xl font-bold text-foreground mb-8 text-center">Contact Us</h2>
        <div className="grid md:grid-cols-2 gap-8" style={{ fontFamily: 'system-ui, sans-serif' }}>
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={submitInquiry} className="space-y-4">
                <div><Label>Name *</Label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91…" /></div>
                  <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                </div>
                <div><Label>Brief description *</Label><Textarea required rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></div>
                <Button type="submit" disabled={submitting} className="w-full text-white" style={{ background: accent }}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Inquiry'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {wa && (
              <a href={`https://wa.me/${wa}?text=${waMsg}`} target="_blank" rel="noreferrer" onClick={() => trackSubdomainEvent(slug, profile.id, 'whatsapp_click')} className="flex items-center gap-3 p-4 rounded-lg bg-[#25D366] text-white hover:bg-[#1ebe5b]">
                <MessageCircle className="w-5 h-5" /><span className="font-medium">WhatsApp Direct</span>
              </a>
            )}
            {phone && (
              <a href={`tel:${phone}`} onClick={() => trackSubdomainEvent(slug, profile.id, 'phone_click')} className="flex items-center gap-3 p-4 rounded-lg border bg-white hover:bg-muted">
                <Phone className="w-5 h-5" style={{ color: accent }} /><span className="font-medium text-foreground">{phone}</span>
              </a>
            )}
            {address && (
              <div className="p-4 rounded-lg border bg-white">
                <div className="flex items-start gap-2 text-foreground"><MapPin className="w-5 h-5 mt-0.5 shrink-0" style={{ color: accent }} /><span className="text-sm">{address}</span></div>
                <iframe
                  className="mt-3 w-full h-48 rounded border"
                  loading="lazy"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                  title="Office location"
                />
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* FOOTER */}
      <footer className="py-8 px-4 text-center border-t bg-white" style={{ fontFamily: 'system-ui, sans-serif' }}>
        <p className="text-xs text-muted-foreground">This profile is powered by <a href="https://thelexlaw.com" className="underline">TheLexLaw</a></p>
        <p className="text-xs text-muted-foreground mt-1">Are you a lawyer? <a href="https://thelexlaw.com/register-lawyer" className="underline">Get your free profile</a></p>
      </footer>
    </div>
  );
};

export default LawyerSubdomainPage;
