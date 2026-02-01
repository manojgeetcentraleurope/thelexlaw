import { Swords, Target, HelpCircle, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ChatMode = 'beginner' | 'practice' | 'strategy' | 'quiz';

interface ModeSelectorProps {
  selectedMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const modes = [
  {
    id: 'beginner' as ChatMode,
    label: 'Beginner',
    icon: GraduationCap,
    description: 'Guided help for new lawyers',
  },
  {
    id: 'practice' as ChatMode,
    label: 'Practice',
    icon: Swords,
    description: 'Simulate courtroom debates',
  },
  {
    id: 'strategy' as ChatMode,
    label: 'Strategy',
    icon: Target,
    description: 'Get case strategy advice',
  },
  {
    id: 'quiz' as ChatMode,
    label: 'Quiz',
    icon: HelpCircle,
    description: 'Test your legal knowledge',
  },
];

export const ModeSelector = ({ selectedMode, onModeChange }: ModeSelectorProps) => {
  return (
    <div className="flex gap-2 p-1 bg-muted/50 rounded-lg">
      {modes.map((mode) => {
        const Icon = mode.icon;
        const isSelected = selectedMode === mode.id;
        
        return (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200",
              isSelected
                ? "bg-secondary text-secondary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
            title={mode.description}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
};
