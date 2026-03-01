import { useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

const RTIGenerator = () => {
  const [form, setForm] = useState({
    name: '', address: '', state: '', department: '', information: '',
    dateFrom: '', dateTo: '', format: 'Certified copy', language: 'English',
  });

  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-2">
          RTI Application Generator - <span className="text-secondary">Free</span>
        </h1>
        <p className="text-muted-foreground mb-8">Generate a ready-to-send RTI application in minutes</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="legal-card space-y-4">
            <div><Label>Your Full Name *</Label><Input value={form.name} onChange={e => update('name', e.target.value)} /></div>
            <div><Label>Your Address *</Label><Textarea value={form.address} onChange={e => update('address', e.target.value)} rows={2} /></div>
            <div>
              <Label>State *</Label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.state} onChange={e => update('state', e.target.value)}>
                <option value="">Select State</option>
                <option>Delhi</option><option>Maharashtra</option><option>Karnataka</option><option>Tamil Nadu</option><option>Uttar Pradesh</option><option>West Bengal</option><option>Gujarat</option><option>Rajasthan</option><option>Other</option>
              </select>
            </div>
            <div><Label>Department/Ministry *</Label><Input value={form.department} onChange={e => update('department', e.target.value)} placeholder="e.g., Municipal Corporation, PWD" /></div>
            <div><Label>Information Sought *</Label><Textarea value={form.information} onChange={e => update('information', e.target.value)} rows={4} placeholder="Describe what information you need..." /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>From Date</Label><Input type="date" value={form.dateFrom} onChange={e => update('dateFrom', e.target.value)} /></div>
              <div><Label>To Date</Label><Input type="date" value={form.dateTo} onChange={e => update('dateTo', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Format</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.format} onChange={e => update('format', e.target.value)}>
                  <option>Certified copy</option><option>Inspection</option><option>Soft copy</option>
                </select>
              </div>
              <div>
                <Label>Language</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.language} onChange={e => update('language', e.target.value)}>
                  <option>English</option><option>Hindi</option><option>Regional</option>
                </select>
              </div>
            </div>
          </div>

          <div className="legal-card sticky top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto">
            <h3 className="font-serif font-bold text-foreground mb-4 text-center">📄 RTI Application Preview</h3>
            <div className="font-serif text-sm leading-relaxed space-y-4 text-foreground">
              <p className="text-center font-bold underline">APPLICATION UNDER RIGHT TO INFORMATION ACT, 2005</p>
              <p>To,<br />The Public Information Officer,<br />{form.department || '[Department/Ministry]'}<br />{form.state || '[State]'}</p>
              <p>Subject: Request for Information under RTI Act, 2005</p>
              <p>Sir/Madam,</p>
              <p>I, <strong>{form.name || '[Your Name]'}</strong>, residing at {form.address || '[Your Address]'}, hereby seek the following information under the Right to Information Act, 2005:</p>
              <div className="p-3 bg-muted rounded-lg">
                <p><strong>Information Sought:</strong></p>
                <p>{form.information || '[Description of information needed]'}</p>
                {(form.dateFrom || form.dateTo) && (
                  <p className="mt-2"><strong>Time Period:</strong> {form.dateFrom || '___'} to {form.dateTo || '___'}</p>
                )}
              </div>
              <p><strong>Preferred Format:</strong> {form.format}</p>
              <p><strong>Language:</strong> {form.language}</p>
              <p>I am enclosing an application fee of ₹10 (Ten Rupees) by way of [Indian Postal Order / Demand Draft / Court Fee Stamp].</p>
              <p>If the requested information pertains to another public authority, please transfer this application under Section 6(3) of the RTI Act.</p>
              <div className="pt-4">
                <p>Thanking you,</p>
                <p className="font-semibold mt-2">{form.name || '[Your Name]'}</p>
                <p>{form.address || '[Address]'}</p>
                <p>Date: {new Date().toLocaleDateString('en-IN')}</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="p-3 bg-muted rounded-lg text-xs text-muted-foreground">
                <p className="font-semibold text-foreground mb-1">📌 How to send:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Print this application</li>
                  <li>Attach ₹10 fee (IPO/DD/Court Fee Stamp)</li>
                  <li>Send by registered post or submit in person</li>
                  <li>Response expected within 30 days</li>
                </ul>
              </div>
              <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">Download PDF</Button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default RTIGenerator;
