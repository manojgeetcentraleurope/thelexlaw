import { Link } from 'react-router-dom';
import { Search, FileText, Home, Scale, ClipboardList, CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';

const tools = [
  {
    icon: Search,
    title: 'FIR Section Explainer',
    description: 'Understand what sections in an FIR mean in plain language',
    link: '/tools/fir-explainer',
  },
  {
    icon: FileText,
    title: 'Cheque Bounce Notice',
    description: 'Generate Section 138 NI Act notice instantly',
    link: '/tools/cheque-bounce-notice',
  },
  {
    icon: Home,
    title: 'Rent Agreement Checker',
    description: 'Upload and get red flags highlighted',
    link: '/tools',
  },
  {
    icon: Scale,
    title: 'Bail Eligibility Checker',
    description: 'Know if an offence is bailable instantly',
    link: '/tools/bail-checker',
  },
  {
    icon: ClipboardList,
    title: 'RTI Application Generator',
    description: 'Draft RTI applications in minutes',
    link: '/tools/rti-generator',
  },
  {
    icon: CalendarClock,
    title: 'Court Date Reminder',
    description: 'Never miss a hearing date',
    link: '/tools',
  },
];

export const FreeToolsTeaser = () => {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
            Free Legal Tools for <span className="text-secondary">Every Indian</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool, index) => (
            <div key={index} className="legal-card hover:border-secondary/50 transition-all duration-300 hover:shadow-elevated flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-4">
                <tool.icon className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="font-serif text-lg font-bold text-foreground mb-2">{tool.title}</h3>
              <p className="text-sm text-muted-foreground mb-4 flex-1">{tool.description}</p>
              <Link to={tool.link}>
                <Button variant="outline" size="sm" className="w-full">
                  Try Free
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
