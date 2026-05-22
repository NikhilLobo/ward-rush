import { motion } from 'framer-motion';

export type NavTab = 'home' | 'practice' | 'leaderboard' | 'achievements' | 'profile';

interface Props {
  active: NavTab;
  onChange: (tab: NavTab) => void;
}

const TABS: { id: NavTab; icon: string; label: string }[] = [
  { id: 'home',         icon: '🏠', label: 'Home'        },
  { id: 'practice',    icon: '📚', label: 'Practice'    },
  { id: 'leaderboard', icon: '🏆', label: 'Board'       },
  { id: 'achievements',icon: '🎖️', label: 'Awards'      },
  { id: 'profile',     icon: '👤', label: 'Profile'     },
];

export default function BottomNav({ active, onChange }: Props) {
  return (
    <div className="shrink-0 flex border-t border-gray-800 bg-gray-900">
      {TABS.map(tab => (
        <button
          key={tab.id}
          onPointerDown={() => onChange(tab.id)}
          className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 relative"
        >
          {active === tab.id && (
            <motion.div
              layoutId="nav-indicator"
              className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-green-400 rounded-full"
            />
          )}
          <span className="text-lg leading-none">{tab.icon}</span>
          <span className={`text-[10px] font-semibold ${active === tab.id ? 'text-green-400' : 'text-gray-600'}`}>
            {tab.label}
          </span>
        </button>
      ))}
    </div>
  );
}
