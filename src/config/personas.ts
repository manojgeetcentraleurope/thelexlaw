import { GraduationCap, Swords, Target, HelpCircle, Sparkles, BookOpen, Gavel, Building2, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ChatMode } from '@/components/ModeSelector';

export type Persona = 'client' | 'lawyer' | 'student' | 'firm';

export interface PersonaExample {
  category: string;
  icon: LucideIcon;
  question: string;
}

export interface PersonaConfig {
  id: Persona;
  // Header / branding
  brandTitle: string;
  brandSubtitle: string;
  brandIcon: LucideIcon;
  // Welcome screen
  welcomeTitle: string;
  welcomeSubtitle: string;
  // Mode visibility — empty array means hide selector entirely
  modes: ChatMode[];
  defaultMode: ChatMode;
  // Examples shown on welcome screen + sidebar quick prompts
  examples: PersonaExample[];
  quickPrompts: string[];
  // Input
  placeholders: Partial<Record<ChatMode, string>>;
  defaultPlaceholder: string;
  // Footer
  disclaimer: string;
  inputFooter: string;
  // Lawyer recommendations: hide for advocates
  showLawyerRecommendations: boolean;
  // Show enterprise demo banner
  showDemoBanner?: boolean;
}

export const PERSONA_CONFIG: Record<Persona, PersonaConfig> = {
  client: {
    id: 'client',
    brandTitle: 'TheLexLaw Assistant',
    brandSubtitle: 'Plain-English legal help',
    brandIcon: User,
    welcomeTitle: 'Get legal help in plain English',
    welcomeSubtitle: 'Ask anything about your legal issue. Free, private, no signup needed.',
    modes: [],
    defaultMode: 'beginner',
    examples: [
      { category: 'Tenant Rights', icon: BookOpen, question: 'My landlord is asking me to vacate without notice. What are my rights?' },
      { category: 'Cheque Bounce', icon: BookOpen, question: 'A cheque I received bounced. How do I recover my money?' },
      { category: 'Workplace', icon: BookOpen, question: "My employer hasn't paid my salary for 3 months. What can I do?" },
      { category: 'FIR / Police', icon: BookOpen, question: 'Police have filed an FIR against me. What should I do first?' },
    ],
    quickPrompts: [
      'My landlord is harassing me',
      'How do I file a consumer complaint?',
      "I'm facing domestic violence",
      'My cheque bounced — what now?',
      'How to get anticipatory bail?',
      'What is Section 498A?',
    ],
    placeholders: {},
    defaultPlaceholder: "Describe your legal issue in plain English or Hindi…",
    disclaimer: 'ℹ️ Informational only — not legal advice. For serious matters, consult a verified advocate.',
    inputFooter: 'TheLexLaw Assistant gives plain-English legal information. Not a substitute for a lawyer.',
    showLawyerRecommendations: true,
  },
  lawyer: {
    id: 'lawyer',
    brandTitle: 'LexMentor AI',
    brandSubtitle: 'Your AI litigation coach',
    brandIcon: Gavel,
    welcomeTitle: 'LexMentor AI',
    welcomeSubtitle: 'Practice arguments, simulate courtroom, strategize cases.',
    modes: ['beginner', 'practice', 'strategy', 'quiz'],
    defaultMode: 'practice',
    examples: [
      { category: 'Beginner Mode', icon: GraduationCap, question: 'I got a cheating case, my client is accused and I only have the FIR. What should I do next?' },
      { category: 'Practice Mode', icon: Swords, question: 'My client is accused under Section 420 IPC. Help me prepare my defense arguments.' },
      { category: 'Strategy Mode', icon: Target, question: 'Matrimonial dispute — client seeks divorce and maintenance. What is the best legal strategy?' },
      { category: 'Quiz Mode', icon: HelpCircle, question: 'Quiz me on CrPC bail provisions for non-bailable offences.' },
    ],
    quickPrompts: [
      '498A defense strategy',
      'Cross-examine hostile witness',
      'Bail application u/s 437 CrPC',
      'Anticipatory bail argument',
      'Drafting writ petition',
      'NI Act 138 prosecution',
    ],
    placeholders: {
      beginner: "Describe your case in any way you can…",
      practice: "Enter case facts to simulate courtroom debate…",
      strategy: "Describe your case for strategic analysis…",
      quiz: "Ask to test your knowledge…",
    },
    defaultPlaceholder: "Describe your case…",
    disclaimer: '⚖️ Practice tool for advocates. Always verify legal positions with primary sources.',
    inputFooter: 'LexMentor AI helps you practice and prepare. Always verify with primary sources.',
    showLawyerRecommendations: false,
  },
  student: {
    id: 'student',
    brandTitle: 'Student Learning Center',
    brandSubtitle: 'Quiz, study & moot prep',
    brandIcon: GraduationCap,
    welcomeTitle: 'Learn the law the smart way',
    welcomeSubtitle: 'Quiz yourself, study landmark judgments, or prep for moot court.',
    modes: ['quiz', 'beginner', 'strategy'],
    defaultMode: 'quiz',
    examples: [
      { category: 'Quiz Mode', icon: HelpCircle, question: 'Quiz me on the essential ingredients of Section 300 IPC (murder).' },
      { category: 'Study Mode', icon: BookOpen, question: 'Summarize Kesavananda Bharati v. State of Kerala for my constitutional law exam.' },
      { category: 'Moot Prep', icon: Target, question: 'Help me build arguments for the petitioner in an Article 21 right-to-privacy moot problem.' },
      { category: 'Concepts', icon: Sparkles, question: 'Explain the doctrine of basic structure with leading cases.' },
    ],
    quickPrompts: [
      'Quiz me on CrPC bail',
      'Summarize Maneka Gandhi case',
      'Explain mens rea with examples',
      'Doctrine of basic structure',
      'Indian Evidence Act Section 65B',
      'Difference: tort vs crime',
    ],
    placeholders: {
      quiz: "Ask for a quiz, e.g., 'Quiz me on CrPC bail provisions'…",
      beginner: "Ask any concept or judgment to study…",
      strategy: "Ask for moot court argument structure…",
    },
    defaultPlaceholder: "Ask a concept, judgment, or quiz topic…",
    disclaimer: '🎓 Educational use. Verify with prescribed textbooks before exams.',
    inputFooter: 'For learning purposes. Verify with your prescribed textbooks and bare acts.',
    showLawyerRecommendations: false,
  },
  firm: {
    id: 'firm',
    brandTitle: 'TheLexLaw for Teams',
    brandSubtitle: 'Enterprise legal AI',
    brandIcon: Building2,
    welcomeTitle: 'TheLexLaw for Teams',
    welcomeSubtitle: 'You are previewing the assistant. Book a demo to unlock team workspace, compliance calendar, and bulk research.',
    modes: ['strategy', 'beginner'],
    defaultMode: 'strategy',
    examples: [
      { category: 'Compliance', icon: BookOpen, question: 'What are the GST quarterly filing deadlines and penalties for late filing?' },
      { category: 'Corporate', icon: Target, question: 'Outline the legal due-diligence checklist for an acquisition of an Indian private company.' },
      { category: 'Employment', icon: Sparkles, question: 'Draft a POSH compliance summary for a mid-size IT firm.' },
      { category: 'Contracts', icon: Gavel, question: 'Key risks and clauses to negotiate in a SaaS master services agreement under Indian law.' },
    ],
    quickPrompts: [
      'GST compliance checklist',
      'POSH Act requirements',
      'M&A due diligence',
      'Labour law audit',
      'Contract risk review',
      'Data protection (DPDP Act)',
    ],
    placeholders: {
      strategy: "Ask any corporate, compliance, or contract question…",
      beginner: "Describe the matter for analysis…",
    },
    defaultPlaceholder: "Ask any corporate or compliance question…",
    disclaimer: '🏢 Sample output — full SLA, audit trails and team features available in Enterprise plan.',
    inputFooter: 'Sample preview. Book a demo for team workspace, compliance calendar, and bulk research.',
    showLawyerRecommendations: false,
    showDemoBanner: true,
  },
};

export const getPersonaConfig = (persona: Persona): PersonaConfig => PERSONA_CONFIG[persona];
