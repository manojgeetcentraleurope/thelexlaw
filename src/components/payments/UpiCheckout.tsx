import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Loader2, Copy, CheckCircle2, ExternalLink, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import {
  buildUpiLink,
  createPaymentIntent,
  fetchProduct,
  formatINR,
  submitUpiUtr,
  validateUtr,
  UPI_VPA,
  type Product,
  type ProductSlug,
} from '@/lib/payments';

interface Props {
  productSlug: ProductSlug;
  lawyerId?: string;
  defaultEmail?: string;
  defaultPhone?: string;
  defaultName?: string;
  onSuccess?: (paymentId: string) => void;
}

export const UpiCheckout = ({
  productSlug,
  lawyerId,
  defaultEmail = '',
  defaultPhone = '',
  defaultName = '',
  onSuccess,
}: Props) => {
  const { toast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'details' | 'pay' | 'done'>('details');
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState(defaultPhone);
  const [utr, setUtr] = useState('');
  const [utrError, setUtrError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProduct(productSlug)
      .then((p) => {
        if (!p) throw new Error('Product not found');
        setProduct(p);
      })
      .catch((e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }))
      .finally(() => setLoading(false));
  }, [productSlug, toast]);

  const upiLink = useMemo(() => {
    if (!product || !paymentId) return '';
    return buildUpiLink({
      amountPaise: product.amount_paise,
      txnNote: `${product.name} (${paymentId.slice(0, 8)})`,
      txnRef: paymentId.replace(/-/g, '').slice(0, 24),
    });
  }, [product, paymentId]);

  useEffect(() => {
    if (!upiLink) return;
    QRCode.toDataURL(upiLink, { width: 280, margin: 1, color: { dark: '#1E40AF', light: '#FFFFFF' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [upiLink]);

  const handleStartPayment = async () => {
    if (!product) return;
    if (!email && !phone) {
      toast({ title: 'Add contact', description: 'Email or phone required so we can confirm.', variant: 'destructive' });
      return;
    }
    try {
      setSubmitting(true);
      const id = await createPaymentIntent({
        product,
        method: 'upi',
        payer: { email, phone, name },
        lawyerId,
      });
      setPaymentId(id);
      setStep('pay');
    } catch (e: any) {
      toast({ title: 'Could not start payment', description: e.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitUtr = async () => {
    if (!paymentId) return;
    const check = validateUtr(utr);
    if (!check.ok) {
      setUtrError(check.error ?? 'Invalid UTR');
      toast({ title: 'Invalid UTR', description: check.error, variant: 'destructive' });
      return;
    }
    setUtrError(null);
    try {
      setSubmitting(true);
      await submitUpiUtr(paymentId, check.utr);
      setStep('done');
      onSuccess?.(paymentId);
    } catch (e: any) {
      toast({ title: 'Submission failed', description: e.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };


  const copyVpa = async () => {
    await navigator.clipboard.writeText(UPI_VPA);
    toast({ title: 'UPI ID copied', description: UPI_VPA });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!product) return <div className="p-6 text-center text-muted-foreground">Product unavailable.</div>;

  if (step === 'done') {
    return (
      <div className="text-center py-8 space-y-3">
        <CheckCircle2 className="w-14 h-14 mx-auto text-primary" />
        <h3 className="font-serif text-xl font-bold">Payment received — pending verification</h3>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto">
          We&apos;ll verify your UTR within a few hours and notify you on{' '}
          <span className="font-medium text-foreground">{email || phone}</span>. Reference:{' '}
          <code className="text-xs">{paymentId?.slice(0, 8)}</code>
        </p>
      </div>
    );
  }

  if (step === 'details') {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border p-4 bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{product.name}</p>
              <p className="text-xs text-muted-foreground">{product.description}</p>
            </div>
            <p className="font-serif text-2xl font-bold text-primary">{formatINR(product.amount_paise)}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="As per ID" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98xxxxxxx" />
            </div>
          </div>
        </div>

        <Button onClick={handleStartPayment} disabled={submitting} className="w-full" size="lg">
          {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Continue to UPI payment
        </Button>
        <p className="text-[11px] text-muted-foreground text-center">
          Secure UPI · No card details stored · Refunds within 7 days if service not delivered
        </p>
      </div>
    );
  }

  // step === 'pay'
  return (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Pay {formatINR(product.amount_paise)} via UPI</p>
        {qrDataUrl ? (
          <img src={qrDataUrl} alt="UPI QR code" className="mx-auto rounded-lg border w-[240px] h-[240px]" />
        ) : (
          <div className="w-[240px] h-[240px] mx-auto flex items-center justify-center border rounded-lg">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        )}
        <div className="flex items-center justify-center gap-2 text-sm">
          <code className="bg-muted px-2 py-1 rounded font-mono">{UPI_VPA}</code>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyVpa}>
            <Copy className="w-3.5 h-3.5" />
          </Button>
        </div>
        <a href={upiLink} className="inline-flex">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Smartphone className="w-3.5 h-3.5" />
            Open UPI app
            <ExternalLink className="w-3 h-3" />
          </Button>
        </a>
      </div>

      <Alert>
        <AlertDescription className="text-xs">
          1. Scan the QR or tap <b>Open UPI app</b>. 2. Pay <b>{formatINR(product.amount_paise)}</b> to{' '}
          <b>{UPI_VPA}</b>. 3. Copy the UTR / transaction ID from your UPI app and paste below.
        </AlertDescription>
      </Alert>

      <div>
        <Label htmlFor="utr">UTR / Transaction ID</Label>
        <Input
          id="utr"
          value={utr}
          onChange={(e) => { setUtr(e.target.value); if (utrError) setUtrError(null); }}
          aria-invalid={!!utrError}
          maxLength={22}
          placeholder="e.g. 412345678912"
          inputMode="numeric"
          autoComplete="off"
        />
        {utrError ? (
          <p className="text-[11px] text-destructive mt-1">{utrError}</p>
        ) : (
          <p className="text-[11px] text-muted-foreground mt-1">
            12-digit UTR (or the 16-22 character reference your bank app shows), under transaction details.
          </p>
        )}
      </div>

      <Button onClick={handleSubmitUtr} disabled={submitting} className="w-full" size="lg">
        {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        Submit for verification
      </Button>
    </div>
  );
};
