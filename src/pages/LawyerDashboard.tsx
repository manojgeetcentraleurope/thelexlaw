import { useNavigate, Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Sparkles, Crown, CheckCircle2, LogIn, UserPlus, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { CheckoutDialog } from '@/components/payments/CheckoutDialog';
import { useAuth } from '@/hooks/useAuth';
import { useCurrentLawyer } from '@/hooks/useCurrentLawyer';
import { LawyerLeadsPanel } from '@/components/lawyer/LawyerLeadsPanel';

const choices = [
  {
    emoji: '⚖️',
    title: 'Practice Mode',
    description: 'Simulate courtroom scenarios, practice arguments, prepare for cross-examination',
    features: [
      'AI acts as opposing counsel',
      'Judge simulation with tough questions',
      'Witness cross-examination practice',
      'Bail argument preparation',
      'Opening/closing statement practice',
    ],
    cta: 'Start Practice Session →',
    route: '/chat?as=lawyer&mode=practice',
    btnColor: 'bg-blue-600 hover:bg-blue-700',
    hoverBorder: 'hover:border-blue-500',
    focusRing: 'focus:ring-blue-500',
    ariaLabel: 'Select Practice Mode for courtroom simulation',
  },
  {
    emoji: '🎯',
    title: 'Strategy Mode',
    description: 'Get strategic case analysis, identify strengths/weaknesses, plan your approach',
    features: [
      'Case strength & weakness analysis',
      'Defense strategy suggestions',
      'Settlement vs litigation evaluation',
      'Evidence gap identification',
      'Opposing counsel argument prediction',
    ],
    cta: 'Analyze Case Strategy →',
    route: '/chat?as=lawyer&mode=strategy',
    btnColor: 'bg-purple-600 hover:bg-purple-700',
    hoverBorder: 'hover:border-purple-500',
    focusRing: 'focus:ring-purple-500',
    ariaLabel: 'Select Strategy Mode for case analysis',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.2 + i * 0.15, duration: 0.5, ease: 'easeOut' as const },
  }),
};

const LawyerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { lawyer, isPremiumActive } = useCurrentLawyer();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background"
    >
      {/* Header */}
      <header
        className="sticky top-0 z-50 bg-primary h-16 flex items-center justify-between px-4 md:px-8"
        aria-label="Lawyer navigation header"
      >
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-primary-foreground font-medium hover:text-secondary transition-colors focus:ring-2 focus:ring-secondary focus:ring-offset-2 rounded-md px-2 py-1"
          aria-label="Return to homepage"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
        <span className="text-primary-foreground text-sm font-semibold tracking-wide">
          LAWYER DASHBOARD ⚖️
        </span>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12 mt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-12"
        >
          <h1 className="font-bold text-3xl md:text-4xl text-foreground mb-4">
            Welcome, Advocate
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            Choose how you want to use LexMentor AI today
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {choices.map((choice, index) => (
            <motion.div
              key={index}
              custom={index}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
            >
              <Card
                onClick={() => navigate(choice.route)}
                className={`p-6 md:p-10 border-2 border-transparent ${choice.hoverBorder} hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer bg-card rounded-xl active:scale-[0.98] touch-manipulation ${choice.focusRing} focus:ring-2 focus:ring-offset-2`}
                role="button"
                tabIndex={0}
                aria-label={choice.ariaLabel}
                onKeyDown={(e) => e.key === 'Enter' && navigate(choice.route)}
              >
                <div className="text-center">
                  <span className="text-5xl md:text-6xl block mb-6">{choice.emoji}</span>
                  <h2 className="font-bold text-2xl md:text-3xl text-foreground mb-4">
                    {choice.title}
                  </h2>
                  <p className="text-base text-muted-foreground mb-6">
                    {choice.description}
                  </p>
                </div>

                <div className="space-y-2 px-4 mb-8">
                  {choice.features.map((feature, i) => (
                    <p key={i} className="text-sm text-foreground/80">
                      ✓ {feature}
                    </p>
                  ))}
                </div>

                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(choice.route);
                  }}
                  className={`w-full py-4 min-h-[48px] ${choice.btnColor} text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300`}
                >
                  {choice.cta}
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
        {/* Premium status card — either an active badge or the upgrade CTA */}
        {isPremiumActive ? (
          <Card className="mt-12 p-6 md:p-8 border-secondary/40 bg-gradient-to-br from-secondary/10 via-background to-primary/5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-secondary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-serif text-xl md:text-2xl font-bold text-foreground">
                    Premium active
                  </h3>
                  <Badge className="bg-secondary text-secondary-foreground">
                    <Crown className="w-3 h-3 mr-1" /> Premium
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {lawyer?.premium_plan === 'lawyer_premium_yearly' ? 'Yearly plan' : 'Monthly plan'}
                  {lawyer?.premium_end_date && (
                    <> · renews / expires on <b>{new Date(lawyer.premium_end_date).toLocaleDateString('en-IN')}</b></>
                  )}
                </p>
                <ul className="text-xs text-foreground/80 mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1">
                  <li>✓ Priority in AI referrals</li>
                  <li>✓ Premium badge on your listing</li>
                  <li>✓ Leads dashboard</li>
                  <li>✓ Profile analytics</li>
                </ul>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="mt-12 p-6 md:p-8 border-secondary/40 bg-gradient-to-br from-secondary/10 via-background to-primary/5">
            <div className="flex flex-col md:flex-row md:items-center gap-6 justify-between">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0">
                  <Crown className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <h3 className="font-serif text-xl md:text-2xl font-bold text-foreground">
                    Go Premium — get AI referrals & priority listing
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Premium lawyers get prioritized in AI recommendations, a verified badge, and a leads dashboard.
                    Pay securely via UPI.
                  </p>
                  <ul className="text-xs text-foreground/80 mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1">
                    <li>✓ Priority in AI referrals</li>
                    <li>✓ Premium badge</li>
                    <li>✓ Leads dashboard</li>
                    <li>✓ Profile video & analytics</li>
                  </ul>
                </div>
              </div>
              <div className="flex flex-col gap-2 md:items-end">
                <CheckoutDialog
                  productSlug="lawyer_premium_yearly"
                  lawyerId={lawyer?.id}
                  defaultEmail={user?.email ?? ''}
                  defaultName={lawyer?.name}
                  defaultPhone={lawyer?.phone ?? ''}
                  title="Subscribe — Premium Yearly"
                  trigger={
                    <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                      <Sparkles className="w-4 h-4 mr-1.5" /> Upgrade ₹9,999/year
                    </Button>
                  }
                />
                <CheckoutDialog
                  productSlug="lawyer_premium_monthly"
                  lawyerId={lawyer?.id}
                  defaultEmail={user?.email ?? ''}
                  defaultName={lawyer?.name}
                  defaultPhone={lawyer?.phone ?? ''}
                  title="Subscribe — Premium Monthly"
                  trigger={
                    <Button size="sm" variant="outline">Try monthly — ₹999/mo</Button>
                  }
                />
                <Link to="/pricing" className="text-xs text-muted-foreground underline self-center md:self-end">
                  Compare plans
                </Link>
              </div>
            </div>
          </Card>
        )}

        <LawyerLeadsPanel />
      </main>
    </motion.div>
  );
};

export default LawyerDashboard;
