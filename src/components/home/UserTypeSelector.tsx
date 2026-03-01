import { Link } from 'react-router-dom';
import { Scale, BookOpen, Building, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

const userTypes = [
  {
    icon: Scale,
    emoji: '👨‍⚖️',
    title: 'Practicing Advocate',
    description: 'Case strategy, bail drafts, court prep, legal research',
    cta: 'Start Practicing',
    link: '/chat',
  },
  {
    icon: BookOpen,
    emoji: '📚',
    title: 'Law Student',
    description: 'Moot court prep, judgment summaries, exam help',
    cta: 'Start Learning',
    link: '/chat',
  },
  {
    icon: Building,
    emoji: '🏢',
    title: 'Law Firm / Corporate',
    description: 'Team workspace, compliance calendar, bulk research',
    cta: 'Explore Plans',
    link: '/pricing',
  },
  {
    icon: User,
    emoji: '👤',
    title: 'Individual / Public',
    description: 'Understand your rights, draft notices, find lawyers',
    cta: 'Get Help Now',
    link: '/chat',
  },
];

export const UserTypeSelector = () => {
  return (
    <section className="py-16 md:py-24 bg-muted/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
            Built for <span className="text-secondary">Everyone</span> in the Legal Ecosystem
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {userTypes.map((type, index) => (
            <div
              key={index}
              className="legal-card hover:border-secondary/50 transition-all duration-300 hover:shadow-elevated flex flex-col"
            >
              <div className="text-4xl mb-4">{type.emoji}</div>
              <h3 className="font-serif text-lg font-bold text-foreground mb-2">{type.title}</h3>
              <p className="text-sm text-muted-foreground mb-6 flex-1">{type.description}</p>
              <Link to={type.link}>
                <Button variant="outline" size="sm" className="w-full">
                  {type.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
