import { useEffect, useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { SPECIALIZATIONS, COURT_LEVELS, LANGUAGES, INDIAN_STATES, STATE_BAR_COUNCILS } from '@/data/lawyerOptions';
import { CheckCircle, ArrowLeft, ArrowRight, Upload, Loader2, AlertCircle, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SlugClaimSection } from '@/components/SlugClaimSection';
import { SUBDOMAIN_ROOT } from '@/lib/slug';
import { REGISTRATION_STATUS } from '@/lib/registrationStatus';

const STEPS = ['Profile', 'Specialization', 'Verification', 'Done'];

const DRAFT_KEY = 'lexlaw_lawyer_registration_draft';

const EMPTY_FORM = {
  name: '', email: '', phone: '+91', city: '', state: '', office_address: '',
  experience_years: 0, consultation_fee: 500,
  bar_council_number: '', state_bar_council: '',
  specializations: [] as string[], court_levels: [] as string[], languages: ['English', 'Hindi'] as string[],
  bio: '',
  agree_accurate: false, agree_terms: false,
};

type FormState = typeof EMPTY_FORM;
type Errors = Partial<Record<keyof FormState | 'certificate' | 'password', string>>;

const FieldError = ({ msg }: { msg?: string }) =>
  msg ? (
    <p className="flex items-center gap-1 text-xs text-destructive mt-1">
      <AlertCircle className="w-3 h-3 shrink-0" /> {msg}
    </p>
  ) : null;

const errorRing = (msg?: string) => (msg ? 'border-destructive focus-visible:ring-destructive' : '');


const RegisterLawyer = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [draftRestored, setDraftRestored] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);

  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [sanadFile, setSanadFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [slug, setSlug] = useState('');
  const [slugValid, setSlugValid] = useState(false);
  const [claimedSlug, setClaimedSlug] = useState<string | null>(null);

  // Auth-first: a real account is created (or signed into) before step 1 completes.
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authEmailLocked, setAuthEmailLocked] = useState(false);
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u?.email) {
        setAuthUserId(u.id);
        setAuthEmailLocked(true);
        setForm(prev => ({ ...prev, email: u.email as string }));
      }
    });
  }, []);

  // Restore draft (once, on mount)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { form?: Partial<FormState>; step?: number; slug?: string };
        if (saved.form) {
          setForm({ ...EMPTY_FORM, ...saved.form, agree_accurate: false, agree_terms: false });
          if (typeof saved.step === 'number') setStep(Math.min(Math.max(saved.step, 0), 2));
          if (saved.slug) setSlug(saved.slug);
          setDraftRestored(true);
        }
      }
    } catch {
      /* ignore corrupt draft */
    }
    setDraftLoaded(true);
  }, []);

  // Persist draft on change (files are not persistable)
  useEffect(() => {
    if (!draftLoaded || step === 3) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ form, step, slug }));
    } catch {
      /* storage full / disabled */
    }
  }, [form, step, slug, draftLoaded]);

  const clearDraft = () => {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* noop */ }
  };

  const discardDraft = () => {
    clearDraft();
    setForm(EMPTY_FORM);
    setSlug('');
    setStep(0);
    setErrors({});
    setDraftRestored(false);
  };

  const update = (key: keyof FormState, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const toggleArray = (key: 'specializations' | 'court_levels' | 'languages', val: string) => {
    setForm(prev => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter(v => v !== val) : [...prev[key], val],
    }));
    setErrors(prev => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };


  const ACCEPTED_DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
  const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const MAX_SIZE_MB = 5;

  const validateFile = (file: File, accepted: string[]): string | null => {
    if (file.size > MAX_SIZE_MB * 1024 * 1024) return `File must be under ${MAX_SIZE_MB}MB`;
    if (!accepted.includes(file.type)) return 'File type not supported';
    return null;
  };

  const pickFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    accepted: string[],
    setter: (f: File | null) => void,
    onValid?: (f: File) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file, accepted);
    if (err) {
      toast({ title: 'Invalid File', description: err, variant: 'destructive' });
      e.target.value = '';
      return;
    }
    setter(file);
    setErrors(prev => ({ ...prev, certificate: undefined }));
    onValid?.(file);
  };

  const uploadFile = async (file: File, path: string) => {
    const { data, error } = await supabase.storage.from('lawyer-documents').upload(path, file);
    if (error) throw error;
    return data.path;
  };

  const validateStep = () => {
    const next: Errors = {};
    if (step === 0) {
      if (!form.name.trim()) next.name = 'Full name is required';
      const email = form.email.trim();
      if (!email) next.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address';
      if (!form.phone.trim() || form.phone.trim() === '+91') next.phone = 'Phone number is required';
      else if (!/^\+91\d{10}$/.test(form.phone.trim())) next.phone = 'Use +91 followed by 10 digits (e.g. +919876543210)';
      if (!form.city.trim()) next.city = 'City is required';
      if (!form.state) next.state = 'Select your state';
      if (form.experience_years < 0 || form.experience_years > 60) next.experience_years = 'Enter between 0 and 60 years';
      if (form.consultation_fee < 0) next.consultation_fee = 'Fee cannot be negative';
      if (!authUserId) {
        if (!password) (next as any).password = 'Create a password for your account';
        else if (password.length < 8) (next as any).password = 'Password must be at least 8 characters';
      }
    }
    if (step === 1) {
      if (!form.bar_council_number.trim()) next.bar_council_number = 'Bar Council registration number is required';
      if (form.specializations.length === 0) next.specializations = 'Select at least one specialization';
      if (form.languages.length === 0) next.languages = 'Select at least one language';
    }
    if (step === 2) {
      if (!certificateFile) next.certificate = 'Upload your Bar Council certificate to continue';
      if (!form.agree_accurate) next.agree_accurate = 'Please confirm your details are accurate';
      if (!form.agree_terms) next.agree_terms = 'Please accept the Terms and Privacy Policy';
    }
    setErrors(next);
    const count = Object.values(next).filter(Boolean).length;
    if (count > 0) {
      toast({
        title: count === 1 ? '1 field needs attention' : `${count} fields need attention`,
        description: 'We highlighted them below.',
        variant: 'destructive',
      });
      return false;
    }
    return true;
  };


  /** Creates (or signs into) the lawyer's account before the form is submitted. */
  const ensureAccount = async (): Promise<string | null> => {
    if (authUserId) return authUserId;
    const email = form.email.trim();
    setAuthBusy(true);
    try {
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/sign-in`,
          data: { full_name: form.name.trim(), role: 'lawyer' },
        },
      });
      let userId = signUpData?.user?.id ?? null;

      if (signUpErr) {
        // Existing account: sign in with the supplied password instead.
        const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) {
          setErrors(prev => ({
            ...prev,
            password: /invalid/i.test(signInErr.message)
              ? 'An account with this email already exists — enter its password to continue.'
              : signInErr.message,
          }) as Errors);
          toast({ title: 'Could not create your account', description: signInErr.message, variant: 'destructive' });
          return null;
        }
        userId = signInData.user?.id ?? null;
      }

      if (!signUpData?.session && !signUpErr) {
        // Sign in explicitly if signUp did not return a session.
        const { data: si } = await supabase.auth.signInWithPassword({ email, password });
        userId = si.user?.id ?? userId;
      }

      if (!userId) {
        toast({ title: 'Could not create your account', description: 'Please try again.', variant: 'destructive' });
        return null;
      }
      setAuthUserId(userId);
      setAuthEmailLocked(true);
      setPassword('');
      toast({ title: 'Account ready', description: 'You are signed in — your registration will be linked to this account.' });
      return userId;
    } finally {
      setAuthBusy(false);
    }
  };

  const handleNext = async () => {
    if (!validateStep()) return;
    if (step === 0 && !authUserId) {
      const uid = await ensureAccount();
      if (!uid) return;
    }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    try {
      const userId = await ensureAccount();
      if (!userId) { setLoading(false); return; }
      const timestamp = Date.now();
      let certificate_url = '';
      let sanad_url = '';
      let profile_photo_url = '';

      if (certificateFile) {
        certificate_url = await uploadFile(certificateFile, `certificates/${timestamp}_${certificateFile.name}`);
      }
      if (sanadFile) {
        sanad_url = await uploadFile(sanadFile, `sanads/${timestamp}_${sanadFile.name}`);
      }
      if (photoFile) {
        profile_photo_url = await uploadFile(photoFile, `photos/${timestamp}_${photoFile.name}`);
      }

      const { data: regRow, error } = await supabase.from('lawyer_registrations').insert({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        bar_council_number: form.bar_council_number.trim(),
        state_bar_council: form.state_bar_council || null,
        city: form.city.trim(),
        state: form.state,
        experience_years: form.experience_years,
        specializations: form.specializations,
        court_levels: form.court_levels,
        languages: form.languages,
        consultation_fee: form.consultation_fee,
        bio: form.bio.trim() || null,
        office_address: form.office_address.trim() || null,
        certificate_url: certificate_url || null,
        sanad_url: sanad_url || null,
        profile_photo_url: profile_photo_url || null,
        status: REGISTRATION_STATUS.PENDING,
        user_id: userId,
      } as any).select('id').maybeSingle();

      if (error) throw error;

      // Claim subdomain slug if valid
      if (slug && slugValid) {
        const { error: slugErr } = await supabase.from('lawyer_profiles').insert({
          registration_id: regRow?.id || null,
          slug,
          subdomain_status: 'pending_verification',
          subdomain_plan: 'free',
          whatsapp_number: form.phone.trim(),
          office_address: form.office_address.trim() || null,
        } as any);
        if (!slugErr) setClaimedSlug(slug);
      }

      // Notify admins (fire-and-forget)
      if (regRow?.id) {
        supabase.functions
          .invoke('notify-lawyer-registration', { body: { registration_id: regRow.id } })
          .catch((e) => console.warn('notify-lawyer-registration failed', e));
      }

      clearDraft();
      setStep(3);
    } catch (err: any) {
      toast({ title: 'Submission Failed', description: err.message || 'Please try again.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="font-serif text-3xl font-bold text-foreground mb-2">Register as a Lawyer</h1>
        <p className="text-muted-foreground mb-8">Join TheLexLaw and get discovered by clients through AI-powered referrals.</p>

        {draftRestored && step < 3 && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-secondary/30 bg-secondary/10 p-4">
            <p className="text-sm text-foreground flex-1">
              We restored your saved draft. Files (certificate, photo) need to be re-uploaded.
            </p>
            <Button variant="outline" size="sm" onClick={discardDraft}>
              <RotateCcw className="w-4 h-4 mr-2" /> Start fresh
            </Button>
          </div>
        )}


        {/* Progress Bar */}
        <div className="flex items-center mb-10">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                i < step ? 'bg-green-500 text-white' : i === step ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                {i < step ? <CheckCircle className="w-5 h-5" /> : i + 1}
              </div>
              <span className="ml-2 text-xs hidden sm:inline">{label}</span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < step ? 'bg-green-500' : 'bg-muted'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Basic Info */}
        {step === 0 && (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Full Name *</Label>
                  <Input value={form.name} aria-invalid={!!errors.name} className={errorRing(errors.name)} onChange={e => update('name', e.target.value)} placeholder="Adv. Rajesh Kumar" />
                  <FieldError msg={errors.name} />
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input type="email" value={form.email} disabled={authEmailLocked} aria-invalid={!!errors.email} className={errorRing(errors.email)} onChange={e => update('email', e.target.value)} placeholder="lawyer@example.com" />
                  <FieldError msg={errors.email} />
                  {authEmailLocked && <p className="text-xs text-muted-foreground mt-1">Signed in — your registration is linked to this account.</p>}
                </div>
                {!authEmailLocked && (
                  <div>
                    <Label>Create Password *</Label>
                    <Input
                      type="password"
                      value={password}
                      aria-invalid={!!(errors as any).password}
                      className={errorRing((errors as any).password)}
                      onChange={e => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: undefined } as Errors)); }}
                      placeholder="Min. 8 characters"
                    />
                    <FieldError msg={(errors as any).password} />
                    <p className="text-xs text-muted-foreground mt-1">You'll use this to sign in and track your application.</p>
                  </div>
                )}
                <div>
                  <Label>Phone / WhatsApp *</Label>
                  <Input value={form.phone} aria-invalid={!!errors.phone} className={errorRing(errors.phone)} onChange={e => update('phone', e.target.value)} placeholder="+919876543210" />
                  <FieldError msg={errors.phone} />
                </div>
                <div>
                  <Label>Years of Experience</Label>
                  <Input type="number" min={0} max={60} value={form.experience_years} aria-invalid={!!errors.experience_years} className={errorRing(errors.experience_years)} onChange={e => update('experience_years', parseInt(e.target.value) || 0)} />
                  <FieldError msg={errors.experience_years} />
                </div>
                <div>
                  <Label>City *</Label>
                  <Input value={form.city} aria-invalid={!!errors.city} className={errorRing(errors.city)} onChange={e => update('city', e.target.value)} placeholder="Delhi" />
                  <FieldError msg={errors.city} />
                </div>
                <div>
                  <Label>State *</Label>
                  <Select value={form.state} onValueChange={v => update('state', v)}>
                    <SelectTrigger aria-invalid={!!errors.state} className={errorRing(errors.state)}><SelectValue placeholder="Select State" /></SelectTrigger>
                    <SelectContent>{INDIAN_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                  <FieldError msg={errors.state} />
                </div>
                <div>
                  <Label>Consultation Fee (₹)</Label>
                  <Input type="number" min={0} value={form.consultation_fee} aria-invalid={!!errors.consultation_fee} className={errorRing(errors.consultation_fee)} onChange={e => update('consultation_fee', parseInt(e.target.value) || 0)} />
                  <FieldError msg={errors.consultation_fee} />
                </div>

              </div>
              <div><Label>Office Address</Label><Textarea value={form.office_address} onChange={e => update('office_address', e.target.value)} rows={2} /></div>

              <div>
                <Label>Profile Photo (Optional, JPG/PNG/WebP, max 5MB)</Label>
                <div className="mt-2 flex items-center gap-4">
                  {photoPreview && (
                    <img src={photoPreview} alt="Profile preview" className="w-20 h-20 rounded-full object-cover border" />
                  )}
                  <label className="flex-1 flex items-center gap-2 cursor-pointer border-2 border-dashed border-muted-foreground/30 rounded-lg p-4 hover:border-secondary transition-colors">
                    <Upload className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground truncate">{photoFile ? photoFile.name : 'Click to upload your photo'}</span>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={e => pickFile(e, ACCEPTED_PHOTO_TYPES, setPhotoFile, (f) => {
                        const reader = new FileReader();
                        reader.onload = ev => setPhotoPreview((ev.target?.result as string) || '');
                        reader.readAsDataURL(f);
                      })}
                    />
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Professional Details */}
        {step === 1 && (
          <Card>
            <CardContent className="pt-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Bar Council Registration No. *</Label>
                  <Input value={form.bar_council_number} aria-invalid={!!errors.bar_council_number} className={errorRing(errors.bar_council_number)} onChange={e => update('bar_council_number', e.target.value)} placeholder="D/1234/2020" />
                  <FieldError msg={errors.bar_council_number} />
                </div>
                <div>
                  <Label>State Bar Council</Label>
                  <Select value={form.state_bar_council} onValueChange={v => update('state_bar_council', v)}>
                    <SelectTrigger><SelectValue placeholder="Select Bar Council" /></SelectTrigger>
                    <SelectContent>{STATE_BAR_COUNCILS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Specializations * (select at least one)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                  {SPECIALIZATIONS.map(spec => (
                    <div key={spec} className="flex items-center gap-2">
                      <Checkbox checked={form.specializations.includes(spec)} onCheckedChange={() => toggleArray('specializations', spec)} />
                      <span className="text-sm">{spec}</span>
                    </div>
                  ))}
                </div>
                <FieldError msg={errors.specializations} />
              </div>


              <div>
                <Label>Court Levels</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                  {COURT_LEVELS.map(level => (
                    <div key={level} className="flex items-center gap-2">
                      <Checkbox checked={form.court_levels.includes(level)} onCheckedChange={() => toggleArray('court_levels', level)} />
                      <span className="text-sm">{level}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>Languages * (select at least one)</Label>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-2 mt-2">
                  {LANGUAGES.map(lang => (
                    <div key={lang} className="flex items-center gap-2">
                      <Checkbox checked={form.languages.includes(lang)} onCheckedChange={() => toggleArray('languages', lang)} />
                      <span className="text-sm">{lang}</span>
                    </div>
                  ))}
                </div>
                <FieldError msg={errors.languages} />
              </div>


              <div>
                <Label>Bio / About ({form.bio.length}/500)</Label>
                <Textarea value={form.bio} onChange={e => { if (e.target.value.length <= 500) update('bio', e.target.value); }} rows={4} placeholder="Describe your experience, achievements..." />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Verification */}
        {step === 2 && (
          <Card>
            <CardContent className="pt-6 space-y-6">
              <div>
                <Label>Bar Council Certificate * (PDF or Image, max 5MB)</Label>
                <div className="mt-2">
                  <label className={`flex items-center gap-2 cursor-pointer border-2 border-dashed rounded-lg p-6 hover:border-secondary transition-colors ${errors.certificate ? 'border-destructive' : 'border-muted-foreground/30'}`}>
                    <Upload className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{certificateFile ? certificateFile.name : 'Click to upload certificate'}</span>
                    <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={e => pickFile(e, ACCEPTED_DOC_TYPES, setCertificateFile)} />
                  </label>
                </div>
                <FieldError msg={errors.certificate} />
              </div>


              <div>
                <Label>Sanad / Enrollment Certificate (Optional)</Label>
                <div className="mt-2">
                  <label className="flex items-center gap-2 cursor-pointer border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-secondary transition-colors">
                    <Upload className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{sanadFile ? sanadFile.name : 'Click to upload sanad'}</span>
                    <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={e => pickFile(e, ACCEPTED_DOC_TYPES, setSanadFile)} />
                  </label>
                </div>
              </div>

              <SlugClaimSection
                fullName={form.name}
                city={form.city}
                value={slug}
                onChange={setSlug}
                onValidityChange={setSlugValid}
              />

              <div className="space-y-3 pt-4 border-t">
                <div>
                  <div className="flex items-start gap-2">
                    <Checkbox checked={form.agree_accurate} aria-invalid={!!errors.agree_accurate} className={errors.agree_accurate ? 'border-destructive' : ''} onCheckedChange={v => update('agree_accurate', !!v)} />
                    <span className="text-sm">I confirm all information provided is accurate and I am a practicing advocate enrolled with a State Bar Council.</span>
                  </div>
                  <FieldError msg={errors.agree_accurate} />
                </div>
                <div>
                  <div className="flex items-start gap-2">
                    <Checkbox checked={form.agree_terms} aria-invalid={!!errors.agree_terms} className={errors.agree_terms ? 'border-destructive' : ''} onCheckedChange={v => update('agree_terms', !!v)} />
                    <span className="text-sm">I agree to <a href="/terms-of-service" target="_blank" className="text-secondary underline">Terms of Service</a> and <a href="/privacy-policy" target="_blank" className="text-secondary underline">Privacy Policy</a>.</span>
                  </div>
                  <FieldError msg={errors.agree_terms} />
                </div>
              </div>

            </CardContent>
          </Card>
        )}

        {/* Step 4: Success */}
        {step === 3 && (
          <Card>
            <CardContent className="pt-10 pb-10 text-center space-y-6">
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-foreground">Profile Submitted Successfully!</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                We will verify your credentials within 24-48 hours. You'll receive a confirmation email at <strong>{form.email}</strong>.
              </p>
              {claimedSlug && (
                <div className="bg-secondary/10 border border-secondary/30 rounded-lg p-4 max-w-md mx-auto text-left">
                  <p className="text-sm font-semibold text-foreground mb-1">🌐 Your free web profile is reserved:</p>
                  <p className="text-sm font-mono text-secondary">{claimedSlug}.{SUBDOMAIN_ROOT}</p>
                  <p className="text-xs text-muted-foreground mt-1">Goes live as soon as admin approves your registration.</p>
                </div>
              )}
              <p className="text-sm text-muted-foreground">While you wait, explore our platform:</p>
              <div className="flex justify-center gap-4 flex-wrap">
                <Button variant="outline" onClick={() => navigate('/')}>Browse as User</Button>
                {claimedSlug && <Button variant="outline" onClick={() => navigate('/my-web-presence')}>Manage Web Presence</Button>}
                <Button className="bg-secondary text-secondary-foreground hover:bg-secondary/90" onClick={() => navigate('/pricing')}>View Pricing Plans</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation Buttons */}
        {step < 3 && (
          <div className="flex justify-between mt-8">
            <Button variant="outline" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Previous
            </Button>
            {step < 2 ? (
              <Button onClick={handleNext} disabled={authBusy} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                {authBusy ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating account...</> : <>Next <ArrowRight className="w-4 h-4 ml-2" /></>}
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : 'Submit Registration'}
              </Button>
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default RegisterLawyer;
