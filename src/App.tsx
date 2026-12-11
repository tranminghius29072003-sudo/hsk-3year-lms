import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LMSProvider, useLMS } from './context/LMSContext';
import { Header } from './components/layout/Header';
import { StudyBar } from './components/layout/StudyBar';
import { SettingsModal } from './components/layout/SettingsModal';
import { HanziAgentDrawer } from './components/layout/HanziAgentDrawer';
import { CommandPalette } from './components/layout/CommandPalette';
import { HomeLauncher } from './components/home/HomeLauncher';
import { RoadmapView } from './components/roadmap/RoadmapView';
import { ClassroomView } from './components/classroom/ClassroomView';
import { ArcadeHub } from './components/games/ArcadeHub';
import { WaygroundBlitz } from './components/games/WaygroundBlitz';
import { GestureDojo } from './components/games/GestureDojo';
import { BattleArena } from './components/games/BattleArena';
import { BambooGarden3D } from './components/games/BambooGarden3D';
import { AIVoiceStudio } from './components/games/AIVoiceStudio';
import { FocusStudyRoom } from './components/games/FocusStudyRoom';
import { WorldExplorerLesson } from './components/games/WorldExplorerLesson';
import { ToneHero2D } from './components/games/ToneHero2D';
import { PassportBookModal } from './components/games/PassportBookModal';
import { MistakeVaultModal } from './components/games/MistakeVaultModal';
import { ClassicMiniGames } from './components/games/ClassicMiniGames';
import { ToolsHub } from './components/tools/ToolsHub';

const AppShell: React.FC = () => {
  const { activeTab, activeFullscreenGame, toasts } = useLMS();
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen pb-24">
      <Header onOpenCommand={() => setCmdOpen(true)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {activeTab === 'home' && <HomeLauncher />}
            {activeTab === 'roadmap' && <RoadmapView />}
            {activeTab === 'classroom' && <ClassroomView />}
            {activeTab === 'arcade' && <ArcadeHub />}
            {activeTab === 'tools' && <ToolsHub />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Fullscreen Immersive 2D/3D Game Launcher (ClassMate iPad-style) */}
      <AnimatePresence>
        {activeFullscreenGame && (
          <motion.div
            key={activeFullscreenGame}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22 }}
          >
            {activeFullscreenGame === 'wayground' && <WaygroundBlitz />}
            {activeFullscreenGame === 'gesture' && <GestureDojo />}
            {activeFullscreenGame === 'battle' && <BattleArena />}
            {activeFullscreenGame === 'garden3d' && <BambooGarden3D />}
            {activeFullscreenGame === 'aivoice' && <AIVoiceStudio />}
            {activeFullscreenGame === 'studyroom' && <FocusStudyRoom />}
            {activeFullscreenGame === 'worldexplorer' && <WorldExplorerLesson />}
            {activeFullscreenGame === 'tonehero' && <ToneHero2D />}
            {activeFullscreenGame === 'passport' && <PassportBookModal />}
            {activeFullscreenGame === 'mistakevault' && <MistakeVaultModal />}
            {(activeFullscreenGame === 'flashcards' ||
              activeFullscreenGame === 'sequencing' ||
              activeFullscreenGame === 'matching' ||
              activeFullscreenGame === 'memory' ||
              activeFullscreenGame === 'fillblank') && (
              <ClassicMiniGames mode={activeFullscreenGame} />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toasts */}
      <div className="fixed top-20 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              className={`px-4 py-2 rounded-2xl text-xs font-extrabold shadow-xl border ${
                t.tone === 'error'
                  ? 'bg-rose-600 text-white border-rose-400'
                  : t.tone === 'success'
                  ? 'bg-emerald-600 text-white border-emerald-400'
                  : t.tone === 'xp'
                  ? 'bg-amber-400 text-black border-amber-300'
                  : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)]'
              }`}
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <StudyBar />
      <HanziAgentDrawer />
      <SettingsModal />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <LMSProvider>
      <AppShell />
    </LMSProvider>
  );
}
