import { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { useExperienceStore } from './store/useExperienceStore';
import { soundEngine } from './audio/soundEngine';
import { RoomScene } from './three/RoomScene';
import { TopNav } from './components/TopNav';
import { StoryOverlay } from './components/StoryOverlay';
import { ClassicPortfolio } from './components/ClassicPortfolio';
import { ProjectDrawer } from './components/ProjectDrawer';
import { CvModal } from './components/CvModal';
import { MiniGameModal } from './components/MiniGameModal';
import { ContactModal } from './components/ContactModal';
import { CanvasErrorBoundary } from './components/CanvasErrorBoundary';

export default function App() {
  const worldMode = useExperienceStore((s) => s.worldMode);
  const stage = useExperienceStore((s) => s.stage);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);
  const activeProjectId = useExperienceStore((s) => s.activeProjectId);
  const cvOpen = useExperienceStore((s) => s.cvOpen);
  const gameOpen = useExperienceStore((s) => s.gameOpen);
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const celebrating = useExperienceStore((s) => s.celebrating);
  const setWorldMode = useExperienceStore((s) => s.setWorldMode);
  const setCelebrating = useExperienceStore((s) => s.setCelebrating);
  const nextLineOrChapter = useExperienceStore((s) => s.nextLineOrChapter);
  const prevLineOrChapter = useExperienceStore((s) => s.prevLineOrChapter);
  const openProject = useExperienceStore((s) => s.openProject);
  const setCvOpen = useExperienceStore((s) => s.setCvOpen);
  const setGameOpen = useExperienceStore((s) => s.setGameOpen);
  const closeContact = useExperienceStore((s) => s.closeContact);

  const wheelLockRef = useRef(0);

  // Sync typing loop & soft ambience to current episode stage
  useEffect(() => {
    if (worldMode === 'story' && soundEnabled && stage === 'coding') {
      soundEngine.startTypingLoop();
      soundEngine.setAmbience(true);
    } else if (worldMode === 'story' && soundEnabled) {
      soundEngine.stopTypingLoop();
      soundEngine.setAmbience(true);
    } else {
      soundEngine.stopTypingLoop();
      soundEngine.setAmbience(false);
    }
    return () => {
      soundEngine.stopTypingLoop();
    };
  }, [worldMode, soundEnabled, stage]);

  // Auto-settle celebration animation after 6 seconds
  useEffect(() => {
    if (!celebrating) return;
    const t = window.setTimeout(() => setCelebrating(false), 6000);
    return () => window.clearTimeout(t);
  }, [celebrating, setCelebrating]);

  // Escape key closes whichever modal/drawer is open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (contactOpen) closeContact();
      else if (gameOpen) setGameOpen(false);
      else if (cvOpen) setCvOpen(false);
      else if (activeProjectId) openProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [contactOpen, gameOpen, cvOpen, activeProjectId, closeContact, setGameOpen, setCvOpen, openProject]);

  // Convenient scroll-wheel navigation through conversation turns & room stations
  useEffect(() => {
    if (worldMode !== 'story' || activeProjectId || cvOpen || gameOpen || contactOpen) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 28) return;
      const now = Date.now();
      if (now - wheelLockRef.current < 650) return;
      wheelLockRef.current = now;
      if (e.deltaY > 0) nextLineOrChapter();
      else prevLineOrChapter();
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [worldMode, activeProjectId, cvOpen, gameOpen, contactOpen, nextLineOrChapter, prevLineOrChapter]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#FAF6F0]">
      <TopNav />

      <AnimatePresence mode="wait">
        {worldMode === 'story' ? (
          <motion.main
            key="story-world"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="relative h-screen w-screen overflow-hidden bg-[#2E2620]"
          >
            <CanvasErrorBoundary onFallback={() => setWorldMode('classic')}>
              <Canvas
                shadows
                dpr={[1, 2]}
                camera={{ position: [-1.32, 2.04, 2.38], fov: 42, near: 0.1, far: 45 }}
                gl={{ antialias: true, powerPreference: 'high-performance' }}
              >
                <Suspense fallback={null}>
                  <RoomScene />
                </Suspense>
              </Canvas>
            </CanvasErrorBoundary>

            <StoryOverlay />
          </motion.main>
        ) : (
          <motion.main
            key="classic-world"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ClassicPortfolio />
          </motion.main>
        )}
      </AnimatePresence>

      {/* Shared drawers & modals across both worlds */}
      <ProjectDrawer />
      <CvModal />
      <MiniGameModal />
      <ContactModal />
    </div>
  );
}
