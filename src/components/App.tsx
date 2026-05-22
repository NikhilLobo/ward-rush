import { useEffect, useState } from 'react';
import { subscribeToAuth, type AuthUser } from '../lib/auth';
import { createUserStats } from '../lib/userStats';
import { initFirebase } from '../lib/firebase';
import type { QuestionCategory, QuestionDifficulty } from '../types/game';

import WelcomeScreen from './WelcomeScreen';
import GameContainer from './GameContainer';
import Leaderboard from './Leaderboard';
import Dashboard from './Dashboard';
import PracticeScreen from './PracticeScreen';
import AchievementsScreen from './AchievementsScreen';
import ProfileScreen from './ProfileScreen';
import BottomNav, { type NavTab } from './BottomNav';

type Screen = 'home' | 'game' | 'leaderboard' | 'practice' | 'achievements' | 'profile';

export default function App() {
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined); // undefined = loading
  const [screen, setScreen] = useState<Screen>('home');
  const [navTab, setNavTab] = useState<NavTab>('home');
  const [gameCategory, setGameCategory] = useState<QuestionCategory | undefined>(undefined);
  const [gameDifficulty, setGameDifficulty] = useState<QuestionDifficulty | null | undefined>(undefined);
  const [gameKey, setGameKey] = useState(0);

  // Initialise Firebase and subscribe to auth state
  useEffect(() => {
    initFirebase();
    const unsub = subscribeToAuth(async (u) => {
      setUser(u);
      // Create user doc on first Google sign-in, seeding XP from anonymous sessions
      if (u && !u.isAnonymous) {
        try {
          const totalXP = parseInt(localStorage.getItem('wr_anon_xp') ?? '0', 10) || 0;
          const challengesCompleted = parseInt(localStorage.getItem('wr_anon_games') ?? '0', 10) || 0;
          const accTotal = parseFloat(localStorage.getItem('wr_anon_acc_total') ?? '0') || 0;
          const averageAccuracy = challengesCompleted > 0 ? Math.round(accTotal / challengesCompleted) : 0;
          await createUserStats(u.uid, u.displayName, u.photoURL,
            totalXP > 0 ? { totalXP, challengesCompleted, averageAccuracy } : undefined,
          );
        } catch {
          await createUserStats(u.uid, u.displayName, u.photoURL);
        }
      }
    });
    return unsub;
  }, []);

  function handleNavChange(tab: NavTab) {
    setNavTab(tab);
    setScreen(tab === 'home' ? 'home' : tab);
  }

  function startDailyChallenge() {
    setGameCategory(undefined);
    setGameDifficulty(undefined);
    setGameKey(k => k + 1);
    setScreen('game');
  }

  function startPracticeChallenge(cat: QuestionCategory, diff: QuestionDifficulty | null) {
    setGameCategory(cat);
    setGameDifficulty(diff);
    setGameKey(k => k + 1);
    setScreen('game');
  }

  function goHome() {
    setScreen('home');
    setNavTab('home');
  }

  const isAuthenticated = user !== undefined && user !== null && !user.isAnonymous;
  const showBottomNav = isAuthenticated && screen !== 'game';

  const wrapperStyle: React.CSSProperties = {
    height: '100dvh',
    paddingTop: 'env(safe-area-inset-top)',
    paddingBottom: 'env(safe-area-inset-bottom)',
    paddingLeft: 'env(safe-area-inset-left)',
    paddingRight: 'env(safe-area-inset-right)',
  };

  // Loading state
  if (user === undefined) {
    return (
      <div className="w-full flex flex-col overflow-hidden bg-gray-900 items-center justify-center" style={wrapperStyle}>
        <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col overflow-hidden bg-gray-900" style={wrapperStyle}>
      {/* ── Game screen ── */}
      {screen === 'game' && (
        <GameContainer
          key={gameKey}
          user={user}
          category={gameCategory}
          difficulty={gameDifficulty}
          onGoHome={goHome}
          onShowLeaderboard={() => setScreen('leaderboard')}
          onPractice={(cat) => startPracticeChallenge(cat, null)}
        />
      )}

      {/* ── Leaderboard ── */}
      {screen === 'leaderboard' && (
        <Leaderboard onBack={goHome} />
      )}

      {/* ── Home ── */}
      {screen === 'home' && !isAuthenticated && (
        <WelcomeScreen
          bestXP={(() => { try { return parseInt(localStorage.getItem('wr_best') ?? '0', 10) || 0; } catch { return 0; } })()}
          onStart={startDailyChallenge}
          onLeaderboard={() => setScreen('leaderboard')}
          onPractice={() => setScreen('practice')}
        />
      )}

      {screen === 'home' && isAuthenticated && user && (
        <Dashboard
          user={user}
          onStartDaily={startDailyChallenge}
          onStartPractice={() => { setNavTab('practice'); setScreen('practice'); }}
          onLeaderboard={() => { setNavTab('leaderboard'); setScreen('leaderboard'); }}
        />
      )}

      {/* ── Practice ── */}
      {screen === 'practice' && (
        <PracticeScreen
          onStart={(cat, diff) => startPracticeChallenge(cat, diff)}
          onBack={goHome}
        />
      )}

      {/* ── Achievements ── */}
      {screen === 'achievements' && isAuthenticated && user && (
        <AchievementsScreen user={user} />
      )}

      {/* ── Profile ── */}
      {screen === 'profile' && isAuthenticated && user && (
        <ProfileScreen user={user} />
      )}

      {/* ── Bottom Nav (authenticated only, not during game) ── */}
      {showBottomNav && (
        <BottomNav active={navTab} onChange={handleNavChange} />
      )}
    </div>
  );
}
