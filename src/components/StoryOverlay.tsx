import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  FileText,
  FastForward,
  Gamepad2,
  Calendar,
} from 'lucide-react';
import { PROFILE, PROJECTS, STORY_CHAPTERS } from '../data/portfolio';
import { useExperienceStore } from '../store/useExperienceStore';
import { soundEngine } from '../audio/soundEngine';

function TypewriterText({ text, speed = 13 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    setDisplayed('');
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayed(text);
      return;
    }

    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed]);

  return (
    <span>
      {displayed}
      {displayed.length < text.length && (
        <span className="ml-0.5 inline-block h-4 w-1 animate-pulse rounded-sm bg-[#C97A4A] align-middle" />
      )}
    </span>
  );
}

const STAGE_CAPTIONS: Record<string, string> = {
  doorbell: "Ding-dong! Someone's at the door...",
  walkingToDoor: 'Gladys gets up and walks to the door...',
  visitorEnters: '"Oh hi! Come on in!"',
  pullingChair: 'Pulling up a chair next to the desk...',
};

export function StoryOverlay() {
  const stage = useExperienceStore((s) => s.stage);
  const chapter = useExperienceStore((s) => s.chapter);
  const lineIndex = useExperienceStore((s) => s.lineIndex);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);
  const ringDoorbell = useExperienceStore((s) => s.ringDoorbell);
  const skipToConversation = useExperienceStore((s) => s.skipToConversation);
  const nextLineOrChapter = useExperienceStore((s) => s.nextLineOrChapter);
  const prevLineOrChapter = useExperienceStore((s) => s.prevLineOrChapter);
  const setLineIndex = useExperienceStore((s) => s.setLineIndex);
  const setWorldMode = useExperienceStore((s) => s.setWorldMode);
  const openProject = useExperienceStore((s) => s.openProject);
  const setCvOpen = useExperienceStore((s) => s.setCvOpen);
  const setGameOpen = useExperienceStore((s) => s.setGameOpen);
  const openContact = useExperienceStore((s) => s.openContact);

  const active = STORY_CHAPTERS.find((c) => c.id === chapter) || STORY_CHAPTERS[0];
  const line = active.lines[lineIndex] || active.lines[0];
  const isGladys = line.speaker === 'gladys';
  const isLastLineOverall =
    chapter === 'contact' && lineIndex >= active.lines.length - 1;

  const handleBell = () => {
    soundEngine.unlock();
    soundEngine.playDoorbell();
    ringDoorbell();
  };

  const handleNext = () => {
    if (soundEnabled) soundEngine.playPop(isGladys ? 520 : 440);
    nextLineOrChapter();
  };

  const handlePrev = () => {
    if (soundEnabled) soundEngine.playPop(400);
    prevLineOrChapter();
  };

  const isCutscene =
    stage === 'doorbell' ||
    stage === 'walkingToDoor' ||
    stage === 'visitorEnters' ||
    stage === 'pullingChair';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center px-4 pb-4 sm:px-6 sm:pb-6">
      <AnimatePresence mode="wait">
        {stage === 'coding' && (
          <motion.div
            key="coding-cta"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-auto flex w-full max-w-lg flex-col items-center text-center"
          >
            <div className="mb-3 rounded-2xl border-2 border-[#261C17] bg-[#FAF6F0] px-5 py-3 text-[#18211C] shadow-soft">
              <p className="font-display text-base font-semibold text-[#1F3A2E]">
                Gladys is working at her desk
              </p>
              <p className="mt-0.5 text-xs text-[#46514B] sm:text-sm">
                Ring the doorbell — she&apos;ll walk over, open the door, and pull up a chair to chat.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={handleBell}
                className="group flex items-center gap-2 rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-6 py-2.5 text-sm font-bold text-[#261C17] shadow-soft transition hover:bg-[#FAF6F0]"
              >
                <Bell className="h-4 w-4 transition group-hover:rotate-12" />
                Ring Doorbell
              </button>

              <button
                onClick={() => setWorldMode('classic')}
                className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#1F3A2E] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-card transition hover:bg-[#2E5443]"
              >
                Classic Portfolio
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {isCutscene && (
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto flex items-center gap-3 rounded-full border-2 border-[#261C17] bg-[#FAF6F0] px-5 py-2 text-sm font-semibold text-[#18211C] shadow-soft"
          >
            <span>{STAGE_CAPTIONS[stage]}</span>
            <button
              onClick={skipToConversation}
              className="flex items-center gap-1 rounded-full bg-[#EFE7DA] px-2.5 py-1 text-xs font-semibold text-[#1F3A2E] hover:bg-[#F2CC8F]"
            >
              <FastForward className="h-3 w-3" />
              Skip
            </button>
          </motion.div>
        )}

        {stage === 'conversing' && (
          <motion.div
            key={`${active.id}-${lineIndex}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto w-full max-w-2xl rounded-2xl border-2 border-[#261C17] bg-[#FAF6F0] px-5 py-4 text-[#18211C] shadow-2xl"
          >
            {/* Speaker pill + chapter label */}
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`rounded-full border border-[#261C17] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                    isGladys
                      ? 'bg-[#1F3A2E] text-[#FAF6F0]'
                      : 'bg-[#D99B4E] text-[#261C17]'
                  }`}
                >
                  {isGladys ? 'Gladys' : 'You'}
                </span>
                <span className="font-display text-sm font-semibold text-[#1F3A2E]">
                  {active.number} · {active.title}
                </span>
              </div>

              {/* Turn dots inside this chapter */}
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Conversation lines">
                {active.lines.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setLineIndex(idx)}
                    aria-label={`Line ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === lineIndex
                        ? 'w-5 bg-[#1F3A2E]'
                        : 'w-2 bg-[#CFC5B4] hover:bg-[#8E9B92]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* High-contrast dialogue line */}
            <p className="min-h-[2.7rem] text-sm leading-relaxed text-[#18211C] sm:text-[15px]">
              <TypewriterText text={line.text} speed={12} />
            </p>

            {/* Chapter actions */}
            {(active.id === 'welcome' || active.id === 'about') && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    if (soundEnabled) soundEngine.playPop(560);
                    setGameOpen(true);
                  }}
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-3.5 py-1.5 text-xs font-bold text-[#261C17] transition hover:bg-[#1F3A2E] hover:text-[#FAF6F0]"
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  Play: Help MindBloom Bloom
                </button>
              </div>
            )}

            {active.id === 'projects' && (
              <div className="mt-3 flex flex-wrap gap-2">
                {PROJECTS.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => {
                      if (soundEnabled) soundEngine.playPop(540);
                      openProject(project.id);
                    }}
                    className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#F2EBE0] px-3.5 py-1.5 text-xs font-semibold text-[#18211C] transition hover:bg-[#F2CC8F]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: project.accentColor }}
                    />
                    {project.title}
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                ))}
                <a
                  href="https://mindbloom-app-two.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#1F3A2E] px-3.5 py-1.5 text-xs font-bold text-[#FAF6F0] transition hover:bg-[#2E5443]"
                >
                  Open Live MindBloom
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            )}

            {active.id === 'journey' && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => setWorldMode('classic')}
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#E5ECE6] px-3.5 py-1.5 text-xs font-semibold text-[#1F3A2E] transition hover:bg-[#1F3A2E] hover:text-[#FAF6F0]"
                >
                  Open full education, skills &amp; KIPI record
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {active.id === 'contact' && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => openContact('meetup')}
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-4 py-1.5 text-xs font-bold text-[#261C17] hover:bg-[#FAF6F0]"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Let&apos;s Meet
                </button>
                <button
                  onClick={() => openContact('message')}
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#1F3A2E] px-3.5 py-1.5 text-xs font-semibold text-[#FAF6F0] hover:bg-[#2E5443]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Send Message
                </button>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#F2EBE0] px-3.5 py-1.5 text-xs font-semibold text-[#18211C] hover:bg-[#F2CC8F]"
                >
                  <Github className="h-3.5 w-3.5" />
                  GitHub
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#F2EBE0] px-3.5 py-1.5 text-xs font-semibold text-[#18211C] hover:bg-[#F2CC8F]"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                  LinkedIn
                </a>
                <button
                  onClick={() => setCvOpen(true)}
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#E5ECE6] px-3.5 py-1.5 text-xs font-semibold text-[#1F3A2E] hover:bg-[#1F3A2E] hover:text-[#FAF6F0]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  CV
                </button>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-3.5 flex items-center justify-between border-t border-[#E1D9CB] pt-2.5">
              <button
                onClick={handlePrev}
                className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#3C4841] transition hover:bg-[#EDE6DA] hover:text-[#18211C]"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              <span className="hidden text-[11px] font-medium text-[#6B766F] sm:inline">
                {active.subline}
              </span>

              <button
                onClick={handleNext}
                className="flex items-center gap-1 rounded-full border-2 border-[#261C17] bg-[#1F3A2E] px-4 py-1.5 text-xs font-semibold text-[#FAF6F0] transition hover:bg-[#2E5443]"
              >
                {isLastLineOverall
                  ? 'Restart Chat'
                  : lineIndex < active.lines.length - 1
                  ? 'Next Line'
                  : 'Next Stop'}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
