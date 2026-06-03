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
import { Loader2, Mail, Lock, User as UserIcon, Scale } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email').max(255),
  password: z.string().min(8, 'Min 8 characters').max(72),
});
const signupSchema = loginSchema.extend({
  fullName: z.string().trim().min(2, 'Enter your full name').max(80),
});

const Auth = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/';
  const { toast } = useToast();

  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate(redirect, { replace: true });
    });
  }, [navigate, redirect]);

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
    const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
    setLoading(false);
    if (error) return toast({ title: 'Login failed', description: error.message, variant: 'destructive' });
    toast({ title: 'Welcome back!' });
    navigate(redirect, { replace: true });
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
        emailRedirectTo: `${window.location.origin}${redirect}`,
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
            <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center shadow-gold">
              <Scale className="w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="font-serif text-2xl">Welcome to TheLexLaw</CardTitle>
          <CardDescription>Sign in or create your account</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as 'login' | 'signup')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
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

          <p className="text-xs text-muted-foreground text-center mt-6">
            Are you a lawyer? <Link to="/lawyer/auth" className="text-primary underline">Sign in as lawyer</Link>
          </p>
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

export default Auth;
