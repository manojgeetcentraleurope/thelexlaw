import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { UpiCheckout } from './UpiCheckout';
import { isLawyerPremiumSlug, type ProductSlug } from '@/lib/payments';
import { AlertTriangle } from 'lucide-react';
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
  const navigate = useNavigate();

  // Hard guard: block premium checkouts that would silently create a
  // payment with lawyer_id=null (admin verify would then never activate premium).
  const missingLawyer = isLawyerPremiumSlug(productSlug) && !lawyerId;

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
              <Button onClick={() => { setOpen(false); navigate('/lawyer-auth'); }}>
                Sign in
              </Button>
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
