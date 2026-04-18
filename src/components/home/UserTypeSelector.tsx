import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const personas = [
  {
    emoji: '👤',
    title: 'Individual / Client',
    description: 'Get help with legal questions in simple language',
    target: 'For: General public, individuals with legal issues',
    cta: 'Get Legal Help →',
    route: '/chat?as=client',
    bgColor: 'bg-green-100',
    btnColor: 'bg-green-600 hover:bg-green-700',
    hoverBorder: 'hover:border-green-500',
  },
  {
    emoji: '⚖️',
    title: 'Practicing Lawyer',
    description: 'Practice arguments, simulate courtroom, strategize cases',
    target: 'For: Advocates, legal practitioners',
    cta: 'Enter Practice Arena →',
    route: '/lawyer-dashboard',
    bgColor: 'bg-blue-100',
    btnColor: 'bg-blue-600 hover:bg-blue-700',
    hoverBorder: 'hover:border-blue-500',
  },
  {
    emoji: '📚',
    title: 'Law Student',
    description: 'Moot court prep, judgment summaries, exam help',
    target: 'For: Law school students, exam preparation',
    cta: 'Start Learning →',
    route: '/student-hub',
    bgColor: 'bg-orange-100',
    btnColor: 'bg-orange-600 hover:bg-orange-700',
    hoverBorder: 'hover:border-orange-500',
  },
  {
    emoji: '🏢',
    title: 'Law Firm / Corporate',
    description: 'Team workspace, compliance calendar, bulk research',
    target: 'For: Law firms, corporate legal teams',
    cta: 'Explore Plans →',
    route: '/enterprise',
    bgColor: 'bg-purple-100',
    btnColor: 'bg-purple-600 hover:bg-purple-700',
    hoverBorder: 'hover:border-purple-500',
  },
];

export const UserTypeSelector = () => {
  const navigate = useNavigate();

  return (
    <section className="py-12 md:py-16 bg-background">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-bold text-3xl md:text-4xl text-foreground mb-4">
            Who are you today?
          </h2>
          <p className="text-lg text-muted-foreground">
            Choose your role to get started with personalized legal assistance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {personas.map((persona, index) => (
            <Card
              key={index}
              onClick={() => navigate(persona.route)}
              className={`p-6 md:p-8 border-2 border-transparent ${persona.hoverBorder} hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-card active:scale-[0.98] touch-manipulation`}
            >
              <div className={`w-20 h-20 ${persona.bgColor} rounded-2xl flex items-center justify-center mb-4`}>
                <span className="text-4xl md:text-5xl">{persona.emoji}</span>
              </div>
              <h3 className="font-bold text-2xl md:text-3xl text-foreground mb-2">
                {persona.title}
              </h3>
              <p className="text-base md:text-lg text-muted-foreground mb-2">
                {persona.description}
              </p>
              <p className="text-sm text-muted-foreground italic mb-6">
                {persona.target}
              </p>
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(persona.route);
                }}
                className={`w-full py-3 md:py-4 min-h-[48px] ${persona.btnColor} text-white rounded-lg font-medium transition-all duration-300`}
              >
                {persona.cta}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
