import { Scale, Swords, Target, HelpCircle, GraduationCap } from 'lucide-react';

interface WelcomeScreenProps {
  onExampleClick: (question: string) => void;
}

const exampleQuestions = [
  {
    icon: GraduationCap,
    category: "Beginner Mode",
    question: "I got a cheating case, my client is accused and I only have the FIR. What should I do next and how do I prepare?",
  },
  {
    icon: GraduationCap,
    category: "Beginner Mode",
    question: "Client came to me with a property dispute. He's confused and I don't have all documents. Help me understand the case.",
  },
  {
    icon: Swords,
    category: "Practice Mode",
    question: "My client is accused under Section 420 IPC for cheating in a property deal. Help me prepare my defense arguments.",
  },
  {
    icon: Target,
    category: "Strategy Mode",
    question: "I have a matrimonial dispute case where my client seeks divorce and maintenance. What's the best legal strategy?",
  },
];

export const WelcomeScreen = ({ onExampleClick }: WelcomeScreenProps) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 animate-fade-in">
      {/* Logo and Title */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 rounded-2xl gradient-hero flex items-center justify-center mx-auto mb-6 shadow-elevated">
          <Scale className="w-10 h-10 text-primary-foreground" />
        </div>
        <h1 className="font-serif text-4xl font-bold text-foreground mb-3">
          LexMentor <span className="text-secondary">AI</span>
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto text-lg">
          Your AI litigation coach for courtroom practice and case strategy
        </p>
      </div>

      {/* Mode Pills */}
      <div className="flex flex-wrap gap-3 justify-center mb-10">
        <div className="flex items-center gap-2 px-4 py-2 bg-secondary/10 rounded-full text-sm text-secondary font-medium">
          <GraduationCap className="w-4 h-4" />
          Beginner Mode
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full text-sm text-muted-foreground">
          <Swords className="w-4 h-4" />
          Practice Mode
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full text-sm text-muted-foreground">
          <Target className="w-4 h-4" />
          Strategy Mode
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full text-sm text-muted-foreground">
          <HelpCircle className="w-4 h-4" />
          Quiz Mode
        </div>
      </div>

      {/* Example Questions */}
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-2 mb-4">
          <Scale className="w-4 h-4 text-secondary" />
          <span className="text-sm font-medium text-muted-foreground">Try these examples</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {exampleQuestions.map((item, index) => (
            <button
              key={index}
              onClick={() => onExampleClick(item.question)}
              className="group legal-card text-left hover:border-secondary/50 transition-all duration-200 hover:shadow-elevated"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/10 transition-colors">
                  <item.icon className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <span className="text-xs font-medium text-secondary uppercase tracking-wide">
                    {item.category}
                  </span>
                  <p className="text-sm text-foreground mt-1 leading-relaxed">
                    {item.question}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-10 max-w-lg text-center">
        <p className="text-xs text-muted-foreground leading-relaxed">
          ⚖️ <strong>Practice Tool:</strong> LexMentor AI is designed for litigation practice and preparation. 
          Always verify legal positions with primary sources and consult senior advocates for actual cases.
        </p>
      </div>
    </div>
  );
};
