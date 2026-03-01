import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Adv. Priya Sharma',
    designation: 'Criminal Lawyer',
    city: 'Delhi',
    quote: 'TheLexLaw AI has revolutionized how I prepare for cases. The IPC section analysis saves me hours of research every week.',
  },
  {
    name: 'Rahul Mehta',
    designation: 'Law Student, NLU',
    city: 'Bangalore',
    quote: 'As a law student, having an AI that explains complex judgments in plain language is incredibly helpful for my moot court preparations.',
  },
  {
    name: 'Sneha Patel',
    designation: 'Small Business Owner',
    city: 'Mumbai',
    quote: 'I used the cheque bounce notice generator when a client refused to pay. The process was simple and the notice was professionally drafted.',
  },
];

export const SocialProof = () => {
  return (
    <section className="py-16 md:py-24 bg-muted/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
            What Legal Professionals <span className="text-secondary">Say</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {testimonials.map((t, index) => (
            <div key={index} className="legal-card">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />
                ))}
              </div>
              <p className="text-foreground leading-relaxed mb-6 italic">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.designation} · {t.city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <p className="text-lg text-muted-foreground">
            Join <span className="font-bold text-foreground">1,000+</span> legal professionals already using TheLexLaw
          </p>
        </div>
      </div>
    </section>
  );
};
