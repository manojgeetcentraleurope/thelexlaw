import { Link } from 'react-router-dom';
import { Scale } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-gold flex items-center justify-center shadow-gold">
                <Scale className="w-5 h-5 text-secondary-foreground" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold leading-tight">
                  TheLexLaw <span className="text-secondary">India</span>
                </h3>
                <p className="text-xs text-primary-foreground/60">AI Legal Assistant</p>
              </div>
            </Link>
            <p className="text-sm text-primary-foreground/70 leading-relaxed max-w-xs">
              Making legal help accessible to every Indian through AI-powered assistance and verified lawyer connections.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-primary-foreground/50 mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="text-primary-foreground/70 hover:text-secondary transition-colors">Home</Link></li>
              <li><Link to="/lawyers" className="text-primary-foreground/70 hover:text-secondary transition-colors">Find a Lawyer</Link></li>
              <li><Link to="/chat" className="text-primary-foreground/70 hover:text-secondary transition-colors">AI Chat</Link></li>
              <li><Link to="/tools" className="text-primary-foreground/70 hover:text-secondary transition-colors">Legal Tools</Link></li>
              <li><Link to="/blog" className="text-primary-foreground/70 hover:text-secondary transition-colors">Blog</Link></li>
            </ul>
          </div>

          {/* For Lawyers */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-primary-foreground/50 mb-4">For Lawyers</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register-lawyer" className="text-primary-foreground/70 hover:text-secondary transition-colors">Register Profile</Link></li>
              <li><Link to="/for-lawyers" className="text-primary-foreground/70 hover:text-secondary transition-colors">Premium Plans</Link></li>
              <li><Link to="/pricing" className="text-primary-foreground/70 hover:text-secondary transition-colors">Pricing</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-primary-foreground/50 mb-4">Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/privacy-policy" className="text-primary-foreground/70 hover:text-secondary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="text-primary-foreground/70 hover:text-secondary transition-colors">Terms of Service</Link></li>
              <li><Link to="/disclaimer" className="text-primary-foreground/70 hover:text-secondary transition-colors">Disclaimer</Link></li>
              <li><Link to="/about" className="text-primary-foreground/70 hover:text-secondary transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="text-primary-foreground/70 hover:text-secondary transition-colors">Contact</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-primary-foreground/10 pt-6 text-center">
          <p className="text-xs text-primary-foreground/50">
            © 2025 TheLexLaw India | Not a law firm | AI responses are for information only | Data Protected under IT Act 2000
          </p>
        </div>
      </div>
    </footer>
  );
};
