import { useState, useMemo } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const numberToWords = (num: number): string => {
  if (num === 0) return 'Zero';
  const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const scales = ['','Thousand','Lakh','Crore'];
  
  if (num < 20) return ones[num];
  if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
  if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' and ' + numberToWords(num % 100) : '');
  if (num < 100000) return numberToWords(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + numberToWords(num % 1000) : '');
  if (num < 10000000) return numberToWords(Math.floor(num / 100000)) + ' Lakh' + (num % 100000 ? ' ' + numberToWords(num % 100000) : '');
  return numberToWords(Math.floor(num / 10000000)) + ' Crore' + (num % 10000000 ? ' ' + numberToWords(num % 10000000) : '');
};

const ChequeBounceNotice = () => {
  const [form, setForm] = useState({
    senderName: '', senderAddress: '', senderCity: '', senderState: '', senderPin: '', senderPhone: '',
    chequeNo: '', chequeDate: '', amount: '', bankName: '', branchName: '',
    recipientName: '', recipientAddress: '', recipientCity: '', recipientState: '', recipientPin: '',
    transactionNature: 'Loan repayment', transactionDesc: '',
    presentationDate: '', dishonourDate: '', dishonourReason: 'Insufficient funds',
    noticeDate: new Date().toISOString().split('T')[0], noticePlace: '',
  });

  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const amountInWords = useMemo(() => {
    const num = parseInt(form.amount);
    return isNaN(num) ? '' : numberToWords(num) + ' Rupees Only';
  }, [form.amount]);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-2">
          Free Section 138 NI Act <span className="text-secondary">Legal Notice Generator</span>
        </h1>
        <p className="text-muted-foreground mb-8">Fill the form and see your legal notice generated in real-time</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="space-y-6">
            {/* Sender */}
            <div className="legal-card">
              <h3 className="font-serif font-bold text-foreground mb-4">Sender (Payee/Creditor) Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label>Full Name *</Label><Input value={form.senderName} onChange={e => update('senderName', e.target.value)} placeholder="Full Name" /></div>
                <div><Label>Phone</Label><Input value={form.senderPhone} onChange={e => update('senderPhone', e.target.value)} placeholder="+91..." /></div>
                <div className="sm:col-span-2"><Label>Address *</Label><Input value={form.senderAddress} onChange={e => update('senderAddress', e.target.value)} placeholder="Full Address" /></div>
                <div><Label>City</Label><Input value={form.senderCity} onChange={e => update('senderCity', e.target.value)} /></div>
                <div><Label>State</Label><Input value={form.senderState} onChange={e => update('senderState', e.target.value)} /></div>
                <div><Label>PIN</Label><Input value={form.senderPin} onChange={e => update('senderPin', e.target.value)} /></div>
              </div>
            </div>

            {/* Cheque */}
            <div className="legal-card">
              <h3 className="font-serif font-bold text-foreground mb-4">Cheque Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label>Cheque Number *</Label><Input value={form.chequeNo} onChange={e => update('chequeNo', e.target.value)} /></div>
                <div><Label>Cheque Date *</Label><Input type="date" value={form.chequeDate} onChange={e => update('chequeDate', e.target.value)} /></div>
                <div><Label>Amount (₹) *</Label><Input type="number" value={form.amount} onChange={e => update('amount', e.target.value)} /></div>
                <div><Label>Amount in Words</Label><Input value={amountInWords} readOnly className="bg-muted" /></div>
                <div><Label>Bank Name *</Label><Input value={form.bankName} onChange={e => update('bankName', e.target.value)} /></div>
                <div><Label>Branch Name</Label><Input value={form.branchName} onChange={e => update('branchName', e.target.value)} /></div>
              </div>
            </div>

            {/* Recipient */}
            <div className="legal-card">
              <h3 className="font-serif font-bold text-foreground mb-4">Recipient (Drawer/Debtor) Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2"><Label>Full Name *</Label><Input value={form.recipientName} onChange={e => update('recipientName', e.target.value)} /></div>
                <div className="sm:col-span-2"><Label>Address *</Label><Input value={form.recipientAddress} onChange={e => update('recipientAddress', e.target.value)} /></div>
                <div><Label>City</Label><Input value={form.recipientCity} onChange={e => update('recipientCity', e.target.value)} /></div>
                <div><Label>State</Label><Input value={form.recipientState} onChange={e => update('recipientState', e.target.value)} /></div>
                <div><Label>PIN</Label><Input value={form.recipientPin} onChange={e => update('recipientPin', e.target.value)} /></div>
              </div>
            </div>

            {/* Transaction */}
            <div className="legal-card">
              <h3 className="font-serif font-bold text-foreground mb-4">Transaction & Dishonour</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>Nature of Transaction</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.transactionNature} onChange={e => update('transactionNature', e.target.value)}>
                    <option>Loan repayment</option><option>Sale consideration</option><option>Rent</option><option>Services rendered</option><option>Other</option>
                  </select>
                </div>
                <div><Label>Description</Label><Input value={form.transactionDesc} onChange={e => update('transactionDesc', e.target.value)} placeholder="Brief description" /></div>
                <div><Label>Presentation Date *</Label><Input type="date" value={form.presentationDate} onChange={e => update('presentationDate', e.target.value)} /></div>
                <div><Label>Dishonour Date *</Label><Input type="date" value={form.dishonourDate} onChange={e => update('dishonourDate', e.target.value)} /></div>
                <div>
                  <Label>Dishonour Reason</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.dishonourReason} onChange={e => update('dishonourReason', e.target.value)}>
                    <option>Insufficient funds</option><option>Account closed</option><option>Stop payment</option><option>Signature mismatch</option><option>Other</option>
                  </select>
                </div>
                <div><Label>Notice Date</Label><Input type="date" value={form.noticeDate} onChange={e => update('noticeDate', e.target.value)} /></div>
                <div><Label>Place of Sending</Label><Input value={form.noticePlace} onChange={e => update('noticePlace', e.target.value)} placeholder="City" /></div>
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div className="legal-card sticky top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto">
            <h3 className="font-serif font-bold text-foreground mb-4 text-center">📄 Live Preview</h3>
            <div className="font-serif text-sm leading-relaxed space-y-4 text-foreground">
              <p className="text-center font-bold text-lg underline">LEGAL NOTICE</p>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Date: {form.noticeDate || '___'}</span>
                <span>Place: {form.noticePlace || '___'}</span>
              </div>
              <div>
                <p>To,</p>
                <p className="font-semibold">{form.recipientName || '[Recipient Name]'}</p>
                <p>{form.recipientAddress || '[Address]'}</p>
                <p>{[form.recipientCity, form.recipientState, form.recipientPin].filter(Boolean).join(', ') || '[City, State, PIN]'}</p>
              </div>
              <p className="font-bold">Subject: Legal Notice under Section 138 of the Negotiable Instruments Act, 1881</p>
              <p>Sir/Madam,</p>
              <p>I, <strong>{form.senderName || '[Sender Name]'}</strong>, residing at {form.senderAddress || '[Address]'}, {[form.senderCity, form.senderState, form.senderPin].filter(Boolean).join(', ') || '[City, State, PIN]'}, hereby serve you this legal notice through the undersigned.</p>
              <p>1. That a sum of <strong>₹{form.amount || '___'}</strong> ({amountInWords || '[Amount in words]'}) was towards {form.transactionNature.toLowerCase()}{form.transactionDesc ? ` - ${form.transactionDesc}` : ''}.</p>
              <p>2. That towards the said amount, you had issued Cheque No. <strong>{form.chequeNo || '___'}</strong> dated {form.chequeDate || '___'} drawn on <strong>{form.bankName || '[Bank Name]'}</strong>, {form.branchName || '[Branch]'}, for a sum of ₹{form.amount || '___'}.</p>
              <p>3. That when the said cheque was presented for encashment on {form.presentationDate || '___'}, the same was returned/dishonoured by the bank on {form.dishonourDate || '___'} with the remark "<strong>{form.dishonourReason}</strong>".</p>
              <p>4. That the dishonour of the said cheque amounts to an offence punishable under Section 138 of the Negotiable Instruments Act, 1881.</p>
              <p>5. You are hereby called upon to pay the said amount of ₹{form.amount || '___'} ({amountInWords || '[Amount in words]'}) within <strong>15 days</strong> from the receipt of this notice, failing which my client shall be constrained to initiate criminal proceedings under Section 138 of the NI Act and/or civil proceedings for recovery of the said amount, without further notice to you.</p>
              <div className="pt-6">
                <p>Yours faithfully,</p>
                <p className="font-semibold mt-2">{form.senderName || '[Sender Name]'}</p>
                <p className="text-xs text-muted-foreground">Date: {form.noticeDate || '___'}</p>
                <p className="text-xs text-muted-foreground">Place: {form.noticePlace || '___'}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold">Download as PDF</Button>
              <Button variant="outline" className="w-full text-foreground border-input">Download as Word</Button>
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">Get a Lawyer to Send This Notice</Button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default ChequeBounceNotice;
