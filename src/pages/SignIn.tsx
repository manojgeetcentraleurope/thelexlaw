import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { REGISTRATION_STATUS } from '@/lib/registrationStatus';
import { Loader2, Mail, Lock, User as UserIcon, Scale } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email').max(255),
  password: z.string().min(8, 'Min 8 characters').max(72),
});
const signupSchema = loginSchema.extend({
  fullName: z.string().trim().min(2, 'Enter your full name').max(80),
});

/**
 * Unified sign-in. After auth, routes by role:
 *   1. user_roles row with 'admin'              → /admin/dashboard
 *   2. lawyer_registrations row for this email  → /lawyer-dashboard (if approved) or pending screen
 *   3. otherwise                                → ?redirect=… or /chat?as=client
 */
const SignIn = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '';
  const { toast } = useToast();

  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Already signed in? Route immediately.
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) await routeByRole(data.session.user.id, data.session.user.email!);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const routeByRole = async (userId: string, userEmail: string) => {
    // Link this account to any lawyer registration / directory row created before sign-in.
    try { await supabase.rpc('claim_lawyer_identity' as any); } catch { /* non-fatal */ }

    // 1. Admin?
    const { data: roleRow } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle();
    if (roleRow) {
      navigate(redirect || '/admin/dashboard', { replace: true });
      return;
    }

    // 2. Lawyer registration?
    const { data: reg } = await supabase
      .from('lawyer_registrations')
      .select('id, status')
      .or(`user_id.eq.${userId},email.ilike.${userEmail}`)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (reg) {
      if (reg.status === REGISTRATION_STATUS.VERIFIED) {
        // Link user_id if missing
        await supabase
          .from('lawyer_registrations')
          .update({ user_id: userId })
          .eq('id', reg.id)
          .is('user_id', null);
        navigate(redirect || '/lawyer-dashboard', { replace: true });
        return;
      }
      toast({
        title: 'Pending admin approval',
        description: "Your lawyer registration is being reviewed. You'll get access once approved.",
      });
      navigate(redirect || '/', { replace: true });
      return;
    }

    // 3. Regular client
    navigate(redirect || '/chat?as=client', { replace: true });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const f: Record<string, string> = {};
      parsed.error.errors.forEach((er) => er.path[0] && (f[er.path[0] as string] = er.message));
      setErrors(f);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setLoading(false);
    if (error) return toast({ title: 'Login failed', description: error.message, variant: 'destructive' });
    toast({ title: 'Welcome back!' });
    if (data.user) await routeByRole(data.user.id, data.user.email!);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = signupSchema.safeParse({ email, password, fullName });
    if (!parsed.success) {
      const f: Record<string, string> = {};
      parsed.error.errors.forEach((er) => er.path[0] && (f[er.path[0] as string] = er.message));
      setErrors(f);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/sign-in`,
        data: { full_name: parsed.data.fullName },
      },
    });
    setLoading(false);
    if (error) return toast({ title: 'Signup failed', description: error.message, variant: 'destructive' });
    toast({
      title: 'Check your email',
      description: 'We sent a verification link. Confirm it, then sign in.',
    });
    setTab('login');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Link to="/" className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center shadow-gold">
              <Scale className="w-6 h-6 text-primary-foreground" />
            </Link>
          </div>
          <CardTitle className="font-serif text-2xl">Welcome to TheLexLaw</CardTitle>
          <CardDescription>One sign-in for clients, lawyers & admins</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as 'login' | 'signup')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4 mt-4">
                <Field icon={<Mail />} label="Email" id="li-email" type="email"
                  value={email} onChange={setEmail} err={errors.email} />
                <Field icon={<Lock />} label="Password" id="li-pw" type="password"
                  value={password} onChange={setPassword} err={errors.password} />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Sign In
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4 mt-4">
                <Field icon={<UserIcon />} label="Full name" id="su-name"
                  value={fullName} onChange={setFullName} err={errors.fullName} />
                <Field icon={<Mail />} label="Email" id="su-email" type="email"
                  value={email} onChange={setEmail} err={errors.email} />
                <Field icon={<Lock />} label="Password" id="su-pw" type="password"
                  value={password} onChange={setPassword} err={errors.password} />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Create account
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  By signing up you agree to our{' '}
                  <Link to="/terms-of-service" className="underline">Terms</Link> and{' '}
                  <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.
                </p>
              </form>
            </TabsContent>
          </Tabs>

          <div className="text-xs text-muted-foreground text-center mt-6 space-y-1">
            <p>
              Are you a practicing advocate?{' '}
              <Link to="/register-lawyer" className="text-primary underline">
                Register as a lawyer
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

function Field({ icon, label, id, type = 'text', value, onChange, err }: {
  icon: React.ReactNode; label: string; id: string; type?: string;
  value: string; onChange: (v: string) => void; err?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:w-4 [&_svg]:h-4">{icon}</span>
        <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} className="pl-10" />
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
    </div>
  );
}

export default SignIn;
