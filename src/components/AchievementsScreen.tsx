import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { buildAchievementList } from '../lib/achievements';
import { getUserStats } from '../lib/userStats';
import type { Achievement, AchievementId } from '../types/game';
import type { AuthUser } from '../lib/auth';

interface Props {
  user: AuthUser;
}

export default function AchievementsScreen({ user }: Props) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserStats(user.uid).then(stats => {
      const ids = (stats?.unlockedAchievements ?? []) as AchievementId[];
      setAchievements(buildAchievementList(ids));
      setLoading(false);
    });
  }, [user.uid]);

  const unlocked = achievements.filter(a => a.unlocked);
  const locked = achievements.filter(a => !a.unlocked);

  return (
    <motion.div
      className="flex-1 flex flex-col px-4 py-5 gap-5 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <div>
        <h2 className="text-xl font-black text-white">Achievements</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          {loading ? '...' : `${unlocked.length} / ${achievements.length} unlocked`}
        </p>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {unlocked.length > 0 && (
            <>
              <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold">Unlocked</p>
              {unlocked.map((a, i) => (
                <AchievementCard key={a.id} achievement={a} index={i} />
              ))}
            </>
          )}
          {locked.length > 0 && (
            <>
              <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold mt-4">Locked</p>
              {locked.map((a, i) => (
                <AchievementCard key={a.id} achievement={a} index={i} />
              ))}
            </>
          )}
        </div>
      )}
    </motion.div>
  );
}

function AchievementCard({ achievement, index }: { achievement: Achievement; index: number }) {
  return (
    <motion.div
      className={`flex items-center gap-4 rounded-2xl border px-4 py-3.5 ${
        achievement.unlocked
          ? 'bg-yellow-500/10 border-yellow-700/50'
          : 'bg-gray-800/40 border-gray-700/40 opacity-50'
      }`}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: achievement.unlocked ? 1 : 0.5, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <span className="text-3xl shrink-0">{achievement.unlocked ? achievement.icon : '🔒'}</span>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-black ${achievement.unlocked ? 'text-white' : 'text-gray-500'}`}>
          {achievement.title}
        </p>
        <p className="text-xs text-gray-500 mt-0.5 leading-snug">{achievement.description}</p>
      </div>
      {achievement.unlocked && (
        <span className="text-yellow-400 text-lg shrink-0">✓</span>
      )}
    </motion.div>
  );
}
