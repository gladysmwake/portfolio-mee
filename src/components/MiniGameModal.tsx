import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gamepad2, ExternalLink, RotateCcw, Calendar, Sparkles } from 'lucide-react';
import { useExperienceStore } from '../store/useExperienceStore';
import { soundEngine } from '../audio/soundEngine';

interface FloatingBubble {
  id: number;
  x: number; // percentage 10..86
  y: number; // percentage 14..82
  vx: number;
  vy: number;
  kind: 'bloom' | 'noise';
  label: string;
}

const BLOOM_LABELS = ['Deep breath', 'Rest', 'Clarity', 'Small step', 'Kindness', 'Focus'];
const NOISE_LABELS = ['47 tabs open', '2am overthinking', 'Imposter noise', 'Scope creep'];

const TARGET_BLOOMS = 6;

export function MiniGameModal() {
  const gameOpen = useExperienceStore((s) => s.gameOpen);
  const setGameOpen = useExperienceStore((s) => s.setGameOpen);
  const markGameCompleted = useExperienceStore((s) => s.markGameCompleted);
  const openContact = useExperienceStore((s) => s.openContact);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'won'>('ready');
  const [blooms, setBlooms] = useState(0);
  const [clearedNoise, setClearedNoise] = useState(0);
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([]);
  const nextId = useRef(1);

  const spawnBubble = (kind?: 'bloom' | 'noise'): FloatingBubble => {
    const chosenKind = kind ?? (Math.random() < 0.62 ? 'bloom' : 'noise');
    const pool = chosenKind === 'bloom' ? BLOOM_LABELS : NOISE_LABELS;
    return {
      id: nextId.current++,
      x: 12 + Math.random() * 72,
      y: 16 + Math.random() * 64,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.36,
      kind: chosenKind,
      label: pool[Math.floor(Math.random() * pool.length)],
    };
  };

  const startGame = () => {
    soundEngine.unlock();
    if (soundEnabled) soundEngine.playPop(520);
    setBlooms(0);
    setClearedNoise(0);
    setBubbles([
      spawnBubble('bloom'),
      spawnBubble('bloom'),
      spawnBubble('noise'),
      spawnBubble('bloom'),
      spawnBubble('noise'),
    ]);
    setPhase('playing');
  };

  // Smooth gentle floating loop while playing
  useEffect(() => {
    if (!gameOpen || phase !== 'playing') return;
    const id = window.setInterval(() => {
      setBubbles((prev) => {
        const moved = prev.map((b) => {
          let nx = b.x + b.vx;
          let ny = b.y + b.vy;
          let nvx = b.vx;
          let nvy = b.vy;
          if (nx < 8 || nx > 84) {
            nvx = -nvx;
            nx = Math.max(8, Math.min(84, nx));
          }
          if (ny < 12 || ny > 80) {
            nvy = -nvy;
            ny = Math.max(12, Math.min(80, ny));
          }
          return { ...b, x: nx, y: ny, vx: nvx, vy: nvy };
        });
        if (moved.length < 5) {
          return [...moved, spawnBubble()];
        }
        return moved;
      });
    }, 35);
    return () => window.clearInterval(id);
  }, [gameOpen, phase]);

  const handleTapBubble = (bubble: FloatingBubble) => {
    soundEngine.unlock();
    setBubbles((prev) => {
      const remaining = prev.filter((b) => b.id !== bubble.id);
      return [...remaining, spawnBubble(bubble.kind === 'bloom' ? 'bloom' : undefined)];
    });

    if (bubble.kind === 'bloom') {
      const nextBlooms = blooms + 1;
      setBlooms(nextBlooms);
      if (soundEnabled) soundEngine.playPop(460 + nextBlooms * 55);
      if (nextBlooms >= TARGET_BLOOMS) {
        if (soundEnabled) soundEngine.playWinChime();
        setPhase('won');
        markGameCompleted();
      }
    } else {
      setClearedNoise((n) => n + 1);
      if (soundEnabled) soundEngine.playPop(300);
    }
  };

  const progressPct = Math.min(100, Math.round((blooms / TARGET_BLOOMS) * 100));

  return (
    <AnimatePresence>
      {gameOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGameOpen(false)}
            className="fixed inset-0 z-50 bg-[#14271F]/60 backdrop-blur-sm"
          />

          {/* Flex centering wrapper prevents Framer Motion transform from overriding -translate-y-1/2 */}
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              role="dialog"
              aria-modal="true"
              aria-label="Help MindBloom Bloom mini-game"
              className="pointer-events-auto flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border-2 border-[#261C17] bg-[#FAF6F0] text-[#18211C] shadow-2xl"
            >
              {/* Header */}
              <div className="flex shrink-0 items-center justify-between border-b-2 border-[#261C17] bg-[#F2CC8F] px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <Gamepad2 className="h-5 w-5 text-[#261C17]" />
                  <div>
                    <h2 className="font-display text-lg font-bold leading-tight text-[#261C17]">
                      Help MindBloom Bloom
                    </h2>
                    <p className="text-[11px] font-medium text-[#4A3720]">
                      Catch {TARGET_BLOOMS} calm sparks &amp; pop the noise
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setGameOpen(false)}
                  aria-label="Close mini-game"
                  className="rounded-full border-2 border-[#261C17] bg-[#FAF6F0] p-1.5 text-[#261C17] transition hover:bg-[#1F3A2E] hover:text-[#FAF6F0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Bloom Progress Bar */}
              <div className="h-2 w-full shrink-0 bg-[#E6DDD0]">
                <div
                  className="h-full bg-[#2E6F52] transition-all duration-300"
                  style={{ width: `${phase === 'won' ? 100 : progressPct}%` }}
                />
              </div>

              {/* Body */}
              <div className="overflow-y-auto p-5">
                {phase === 'ready' && (
                  <div className="py-4 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#261C17] bg-[#E5ECE6] text-[#1F3A2E]">
                      <Sparkles className="h-7 w-7" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#1F3A2E]">
                      Clear the late-night noise
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#46514B]">
                      Tap the warm golden sparks to help the flower bloom, and pop the noisy
                      overthinking clouds out of the way. Takes 15 seconds.
                    </p>
                    <button
                      onClick={startGame}
                      className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-[#261C17] bg-[#1F3A2E] px-6 py-2.5 text-sm font-bold text-[#FAF6F0] shadow-soft transition hover:bg-[#2E5443]"
                    >
                      Start Blooming
                    </button>
                  </div>
                )}

                {phase === 'playing' && (
                  <div>
                    <div className="mb-3 flex items-center justify-between text-xs font-semibold">
                      <span className="rounded-full bg-[#E5ECE6] px-3 py-1 text-[#1F3A2E]">
                        Calm sparks: {blooms} / {TARGET_BLOOMS}
                      </span>
                      <span className="rounded-full bg-[#F2EBE0] px-3 py-1 text-[#5E7B6A]">
                        Noise cleared: {clearedNoise}
                      </span>
                    </div>

                    {/* Interactive Playfield */}
                    <div className="relative h-64 w-full overflow-hidden rounded-2xl border-2 border-[#261C17] bg-gradient-to-b from-[#1C3042] via-[#26424A] to-[#1F3A2E] shadow-inner sm:h-72">
                      {/* Growing flower silhouette in center */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center">
                        <div
                          className="flex items-center justify-center rounded-full border-2 border-[#261C17] bg-[#F2CC8F] transition-all duration-300"
                          style={{
                            width: `${28 + blooms * 7}px`,
                            height: `${28 + blooms * 7}px`,
                            opacity: 0.4 + blooms * 0.1,
                          }}
                        >
                          <div className="h-3 w-3 rounded-full bg-[#C97A4A]" />
                        </div>
                        <div className="h-8 w-1.5 rounded-full bg-[#6EB083]" />
                      </div>

                      {/* Floating interactive bubbles */}
                      {bubbles.map((b) => (
                        <button
                          key={b.id}
                          onClick={() => handleTapBubble(b)}
                          style={{ left: `${b.x}%`, top: `${b.y}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none whitespace-nowrap rounded-full border-2 border-[#261C17] px-3 py-1.5 text-xs font-bold shadow-soft transition-transform hover:scale-110 active:scale-95 ${
                            b.kind === 'bloom'
                              ? 'bg-[#F2CC8F] text-[#261C17]'
                              : 'bg-[#465763] text-[#EFEAE2]'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {phase === 'won' && (
                  <div className="py-2 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#261C17] bg-[#F2CC8F] text-[#261C17]">
                      <Sparkles className="h-7 w-7" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#1F3A2E]">
                      In full bloom.
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#46514B]">
                      Look behind this card — Gladys and your avatar are cheering! That calm,
                      uncluttered feeling is exactly what we&apos;re building into{' '}
                      <strong className="text-[#1F3A2E]">MindBloom</strong>.
                    </p>

                    <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                      <a
                        href="https://mindbloom-app-two.vercel.app/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-5 py-2 text-xs font-bold text-[#261C17] hover:bg-[#FAF6F0]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Visit Live MindBloom
                      </a>
                      <button
                        onClick={() => {
                          setGameOpen(false);
                          openContact('meetup');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#1F3A2E] px-4 py-2 text-xs font-bold text-[#FAF6F0] hover:bg-[#2E5443]"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        Chat with Gladys
                      </button>
                      <button
                        onClick={startGame}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-[#54625A] hover:bg-[#EDE6DA]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Play again
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
