import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { UpiCheckout } from './UpiCheckout';
import { isLawyerPremiumSlug, type ProductSlug } from '@/lib/payments';
import { AlertTriangle, Crown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { getPremiumStatus, RENEWAL_WINDOW_DAYS, type PremiumStatus } from '@/lib/premiumStatus';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface Props {
  trigger: React.ReactNode;
  productSlug: ProductSlug;
  lawyerId?: string;
  defaultEmail?: string;
  defaultPhone?: string;
  defaultName?: string;
  title?: string;
}

export const CheckoutDialog = ({
  trigger,
  productSlug,
  lawyerId,
  defaultEmail,
  defaultPhone,
  defaultName,
  title = 'Complete your payment',
}: Props) => {
  const [open, setOpen] = useState(false);
  const [premium, setPremium] = useState<PremiumStatus | null>(null);
  const navigate = useNavigate();

  const isPremiumProduct = isLawyerPremiumSlug(productSlug);

  // Defense in depth: even if a stale CTA is rendered, re-check live premium
  // status when the dialog opens. The DB trigger blocks it server-side too.
  useEffect(() => {
    if (!open || !isPremiumProduct || !lawyerId) return;
    let cancelled = false;
    supabase
      .from('lawyers')
      .select('is_premium, premium_plan, premium_end_date')
      .eq('id', lawyerId)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setPremium(getPremiumStatus(data as any));
      });
    return () => { cancelled = true; };
  }, [open, isPremiumProduct, lawyerId]);

  // Hard guard: block premium checkouts that would silently create a
  // payment with lawyer_id=null (admin verify would then never activate premium).
  const missingLawyer = isPremiumProduct && !lawyerId;
  const alreadyPremium = !!premium?.blocksCheckout;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">{title}</DialogTitle>
        </DialogHeader>

        {missingLawyer ? (
          <div className="py-4 space-y-4">
            <div className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
              <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-foreground">Sign in as a registered lawyer</p>
                <p className="text-muted-foreground mt-1">
                  Premium plans activate on your lawyer profile. Please sign in with the email
                  used on your verified lawyer registration, or register first.
                </p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => { setOpen(false); navigate('/register-lawyer'); }}>
                Register
              </Button>
              <Button onClick={() => { setOpen(false); navigate('/sign-in'); }}>
                Sign in
              </Button>
            </div>
          </div>
        ) : alreadyPremium ? (
          <div className="py-4 space-y-4">
            <div className="flex gap-3 rounded-lg border border-secondary/40 bg-secondary/10 p-4">
              <Crown className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-foreground">Premium is already active</p>
                <p className="text-muted-foreground mt-1">
                  Your plan runs until <b>{premium?.endDateLabel ?? 'further notice'}</b>. You can renew
                  in the last {RENEWAL_WINDOW_DAYS} days before it ends — no payment is needed now.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setOpen(false)}>Got it</Button>
            </div>
          </div>
        ) : (
          <UpiCheckout
            productSlug={productSlug}
            lawyerId={lawyerId}
            defaultEmail={defaultEmail}
            defaultPhone={defaultPhone}
            defaultName={defaultName}
            onSuccess={() => setTimeout(() => setOpen(false), 4000)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
