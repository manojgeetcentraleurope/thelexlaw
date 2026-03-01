import { MessageSquare, Brain, UserCheck } from 'lucide-react';

const steps = [
  {
    icon: MessageSquare,
    step: '01',
    title: 'Ask Your Question',
    description: 'Type in plain English, Hindi, or any Indian language. No legal jargon needed.',
  },
  {
    icon: Brain,
    step: '02',
    title: 'Get AI-Powered Answer',
    description: 'Instant response with IPC/CrPC/BNS citations and relevant case law.',
  },
  {
    icon: UserCheck,
    step: '03',
    title: 'Connect with Expert',
    description: 'AI refers verified lawyers based on your case type and location.',
  },
];

export const HowItWorks = () => {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
            How It <span className="text-secondary">Works</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Get legal help in three simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((item, index) => (
            <div key={index} className="text-center group">
              <div className="w-20 h-20 rounded-2xl gradient-hero flex items-center justify-center mx-auto mb-6 shadow-elevated group-hover:scale-105 transition-transform">
                <item.icon className="w-9 h-9 text-primary-foreground" />
              </div>
              <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                Step {item.step}
              </span>
              <h3 className="font-serif text-xl font-bold text-foreground mt-2 mb-3">{item.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
