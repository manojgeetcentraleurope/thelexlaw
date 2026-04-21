import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { UpiCheckout } from './UpiCheckout';
import type { ProductSlug } from '@/lib/payments';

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
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">{title}</DialogTitle>
        </DialogHeader>
        <UpiCheckout
          productSlug={productSlug}
          lawyerId={lawyerId}
          defaultEmail={defaultEmail}
          defaultPhone={defaultPhone}
          defaultName={defaultName}
          onSuccess={() => setTimeout(() => setOpen(false), 4000)}
        />
      </DialogContent>
    </Dialog>
  );
};
