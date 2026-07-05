import { supabase } from '@/integrations/supabase/client';

export const UPI_VPA = '8010742363@ybl';
export const UPI_PAYEE_NAME = 'TheLexLaw';

export type ProductSlug =
  | 'lawyer_premium_monthly'
  | 'lawyer_premium_yearly'
  | 'doc_cheque_bounce'
  | 'doc_rti'
  | 'doc_legal_notice'
  | 'doc_rental_agreement';

export interface Product {
  id: string;
  slug: ProductSlug;
  name: string;
  description: string | null;
  amount_paise: number;
  product_type: string;
  duration_days: number | null;
  is_active: boolean;
}

export const formatINR = (paise: number) =>
  `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

/** Build a UPI deep link per NPCI spec — opens any UPI app pre-filled. */
export const buildUpiLink = (params: {
  amountPaise: number;
  txnNote: string;
  txnRef: string;
}) => {
  const url = new URL(`upi://pay`);
  url.searchParams.set('pa', UPI_VPA);
  url.searchParams.set('pn', UPI_PAYEE_NAME);
  url.searchParams.set('am', (params.amountPaise / 100).toFixed(2));
  url.searchParams.set('cu', 'INR');
  url.searchParams.set('tn', params.txnNote);
  url.searchParams.set('tr', params.txnRef);
  return url.toString();
};

export async function fetchProduct(slug: ProductSlug): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  return data as Product | null;
}

export const isLawyerPremiumSlug = (slug: ProductSlug) =>
  slug.startsWith('lawyer_premium');

export async function createPaymentIntent(args: {
  product: Product;
  method: 'upi' | 'razorpay';
  payer: { email?: string; phone?: string; name?: string };
  lawyerId?: string;
}) {
  // CRITICAL GUARD: a lawyer_premium payment MUST carry lawyer_id, otherwise
  // the admin verify step cannot flip is_premium and the payment is lost.
  if (isLawyerPremiumSlug(args.product.slug) && !args.lawyerId) {
    throw new Error(
      'Missing lawyer profile. Please sign in as a registered lawyer to purchase a premium plan.',
    );
  }

  const { data: userData } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('payments')
    .insert({
      product_slug: args.product.slug,
      product_type: args.product.product_type,
      amount_paise: args.product.amount_paise,
      method: args.method,
      status: 'pending',
      upi_vpa: args.method === 'upi' ? UPI_VPA : null,
      payer_email: args.payer.email,
      payer_phone: args.payer.phone,
      payer_name: args.payer.name,
      lawyer_id: args.lawyerId ?? null,
      user_id: userData.user?.id ?? null,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function submitUpiUtr(paymentId: string, utr: string) {
  const { error } = await supabase
    .from('payments')
    .update({ status: 'submitted', upi_utr: utr.trim() })
    .eq('id', paymentId)
    .eq('status', 'pending');
  if (error) throw error;
  // Fire-and-forget admin notification. Never block UX on this.
  supabase.functions
    .invoke('notify-payment-submitted', { body: { payment_id: paymentId } })
    .catch((e) => console.warn('notify-payment-submitted failed', e));
}
