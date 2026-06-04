import { Swords, Target, HelpCircle, GraduationCap, BookOpen, Scale } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ChatMode = 'beginner' | 'practice' | 'strategy' | 'quiz' | 'study' | 'moot';

interface ModeSelectorProps {
  selectedMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  /** Optional whitelist of modes to show. Defaults to all. */
  availableModes?: ChatMode[];
}

const ALL_MODES = [
  { id: 'beginner' as ChatMode, label: 'Beginner', icon: GraduationCap, description: 'Guided help' },
  { id: 'practice' as ChatMode, label: 'Practice', icon: Swords, description: 'Simulate courtroom debates' },
  { id: 'strategy' as ChatMode, label: 'Strategy', icon: Target, description: 'Get case strategy advice' },
  { id: 'quiz' as ChatMode, label: 'Quiz', icon: HelpCircle, description: 'Test your knowledge' },
  { id: 'study' as ChatMode, label: 'Study', icon: BookOpen, description: 'Judgment summaries & concept breakdowns' },
  { id: 'moot' as ChatMode, label: 'Moot', icon: Scale, description: 'Moot court argument prep' },
];

export const ModeSelector = ({ selectedMode, onModeChange, availableModes }: ModeSelectorProps) => {
  const modes = availableModes
    ? ALL_MODES.filter((m) => availableModes.includes(m.id))
    : ALL_MODES;

  if (modes.length === 0) return null;

  return (
    <div className="flex gap-2 p-1 bg-muted/50 rounded-lg overflow-x-auto">
      {modes.map((mode) => {
        const Icon = mode.icon;
        const isSelected = selectedMode === mode.id;

        return (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap',
              isSelected
                ? 'bg-secondary text-secondary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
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
