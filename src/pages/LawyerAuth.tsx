import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Lock, Scale, ShieldCheck } from 'lucide-react';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email').max(255),
  password: z.string().min(8, 'Min 8 characters').max(72),
});

const LawyerAuth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) await routeApprovedLawyer(data.session.user.email!);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const routeApprovedLawyer = async (userEmail: string) => {
    // Try to find an approved registration for this email and link it.
    const { data: reg } = await supabase
      .from('lawyer_registrations')
      .select('id, status')
      .ilike('email', userEmail)
      .maybeSingle();

    if (!reg) {
      toast({
        title: 'No registration found',
        description: 'Submit your lawyer registration first.',
        variant: 'destructive',
      });
      navigate('/register-lawyer');
      return;
    }
    if (reg.status !== 'approved') {
      toast({
        title: 'Pending admin approval',
        description: 'Your registration is being reviewed. You’ll get access once approved.',
      });
      return;
    }

    // Link user_id (best-effort; admin policy or self-update may apply)
    const { data: u } = await supabase.auth.getUser();
    if (u.user?.id) {
      await supabase
        .from('lawyer_registrations')
        .update({ user_id: u.user.id })
        .eq('id', reg.id)
        .is('user_id', null);
    }

    navigate('/lawyer-dashboard', { replace: true });
  };

  const submit = async (mode: 'login' | 'signup', e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      const f: Record<string, string> = {};
      parsed.error.errors.forEach((er) => er.path[0] && (f[er.path[0] as string] = er.message));
      setErrors(f);
      return;
    }
    setLoading(true);
    const creds = { email: parsed.data.email, password: parsed.data.password };
    const { error } =
      mode === 'login'
        ? await supabase.auth.signInWithPassword(creds)
        : await supabase.auth.signUp({
            ...creds,
            options: { emailRedirectTo: `${window.location.origin}/lawyer/auth` },
          });
    setLoading(false);
    if (error) return toast({ title: `${mode === 'login' ? 'Login' : 'Signup'} failed`, description: error.message, variant: 'destructive' });

    if (mode === 'signup') {
      toast({
        title: 'Verify your email',
        description: 'Confirm via the email link, then return here to sign in.',
      });
      setTab('login');
      return;
    }
    await routeApprovedLawyer(parsed.data.email);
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
          <CardTitle className="font-serif text-2xl">Lawyer Sign In</CardTitle>
          <CardDescription>For verified advocates on TheLexLaw</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-4">
            <ShieldCheck className="w-4 h-4" />
            <AlertDescription className="text-xs">
              Use the same email you used when registering. After admin approval, your dashboard unlocks automatically.
            </AlertDescription>
          </Alert>

          <Tabs value={tab} onValueChange={(v) => setTab(v as 'login' | 'signup')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">First-time access</TabsTrigger>
            </TabsList>

            {(['login', 'signup'] as const).map((mode) => (
              <TabsContent key={mode} value={mode}>
                <form onSubmit={(e) => submit(mode, e)} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor={`${mode}-em`}>Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id={`${mode}-em`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10" />
                    </div>
                    {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`${mode}-pw`}>Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id={`${mode}-pw`} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10" />
                    </div>
                    {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {mode === 'login' ? 'Sign In' : 'Create lawyer login'}
                  </Button>
                </form>
              </TabsContent>
            ))}
          </Tabs>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Not registered yet? <Link to="/register-lawyer" className="text-primary underline">Register as a lawyer</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default LawyerAuth;
