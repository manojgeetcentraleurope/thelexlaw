import { Scale, BookOpen, Shield, FileText, Users, Building } from 'lucide-react';

interface WelcomeScreenProps {
  onExampleClick: (question: string) => void;
}

const exampleQuestions = [
  {
    icon: Shield,
    category: "Criminal Law",
    question: "Explain Section 302 IPC and its punishment provisions",
  },
  {
    icon: FileText,
    category: "Constitutional Rights",
    question: "What are my fundamental rights under Article 21?",
  },
  {
    icon: Users,
    category: "Family Law",
    question: "What is the procedure for divorce under Hindu Marriage Act?",
  },
  {
    icon: Building,
    category: "Property Law",
    question: "Explain the RERA Act and homebuyer protections",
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
          Law-GPT <span className="text-secondary">India</span>
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto text-lg">
          Your AI-powered guide to Indian legal frameworks, procedures, and rights
        </p>
      </div>

      {/* Feature Pills */}
      <div className="flex flex-wrap gap-2 justify-center mb-10">
        {['Constitution', 'IPC & CrPC', 'Family Laws', 'Property', 'Consumer Rights', 'Company Law'].map((topic) => (
          <span 
            key={topic}
            className="px-3 py-1.5 bg-muted rounded-full text-sm text-muted-foreground"
          >
            {topic}
          </span>
        ))}
      </div>

      {/* Example Questions */}
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-4 h-4 text-secondary" />
          <span className="text-sm font-medium text-muted-foreground">Try asking about</span>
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
          ⚖️ <strong>Legal Disclaimer:</strong> Law-GPT India provides general legal information for educational purposes only. 
          This is not legal advice. For matters specific to your situation, please consult a qualified advocate.
        </p>
      </div>
    </div>
  );
};
