import { Link } from 'react-router-dom';
import { MessageSquare, FileText, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const FeatureShowcase = () => {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
            See It in <span className="text-secondary">Action</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* AI Chat Demo */}
          <div className="legal-card flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg gradient-hero flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-primary-foreground" />
              </div>
              <h3 className="font-serif text-lg font-bold text-foreground">AI Legal Chat</h3>
            </div>
            <div className="bg-muted rounded-lg p-4 mb-4 flex-1">
              <p className="text-sm font-medium text-foreground mb-2">
                "My landlord is not returning security deposit"
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Under Transfer of Property Act Section 108, your landlord is liable to return the security deposit...
              </p>
            </div>
            <Link to="/chat">
              <Button variant="outline" size="sm" className="w-full">
                Read Full Answer →
              </Button>
            </Link>
          </div>

          {/* Document Generator */}
          <div className="legal-card flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg gradient-gold flex items-center justify-center">
                <FileText className="w-5 h-5 text-secondary-foreground" />
              </div>
              <h3 className="font-serif text-lg font-bold text-foreground">Document Generator</h3>
            </div>
            <div className="bg-muted rounded-lg p-4 mb-4 flex-1">
              <p className="text-sm font-medium text-foreground mb-3">
                Generate Cheque Bounce Notice in 2 minutes
              </p>
              <div className="space-y-2">
                <div className="h-8 bg-background rounded border border-border px-3 flex items-center text-xs text-muted-foreground">Creditor Name</div>
                <div className="h-8 bg-background rounded border border-border px-3 flex items-center text-xs text-muted-foreground">Debtor Name</div>
                <div className="h-8 bg-background rounded border border-border px-3 flex items-center text-xs text-muted-foreground">Amount ₹</div>
              </div>
            </div>
            <Link to="/tools/cheque-bounce-notice">
              <Button variant="outline" size="sm" className="w-full">
                Generate Free →
              </Button>
            </Link>
          </div>

          {/* Lawyer Finder */}
          <div className="legal-card flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                <Search className="w-5 h-5 text-accent-foreground" />
              </div>
              <h3 className="font-serif text-lg font-bold text-foreground">Lawyer Finder</h3>
            </div>
            <div className="bg-muted rounded-lg p-4 mb-4 flex-1">
              <div className="h-9 bg-background rounded border border-border px-3 flex items-center text-sm text-muted-foreground mb-3">
                🔍 Find Criminal Lawyer in Delhi
              </div>
              <div className="border border-border rounded-lg p-3 bg-background">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Adv. Rajesh Kumar</p>
                    <p className="text-xs text-muted-foreground">Criminal Law · Delhi · 12 yrs exp</p>
                  </div>
                </div>
              </div>
            </div>
            <Link to="/lawyers">
              <Button variant="outline" size="sm" className="w-full">
                Search Now →
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
