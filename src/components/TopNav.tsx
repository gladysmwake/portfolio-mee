import { Volume2, VolumeX, LayoutGrid, Box, RotateCcw, FileText, Gamepad2, Calendar } from 'lucide-react';
import { STORY_CHAPTERS } from '../data/portfolio';
import { useExperienceStore } from '../store/useExperienceStore';
import { soundEngine } from '../audio/soundEngine';

export function TopNav() {
  const worldMode = useExperienceStore((s) => s.worldMode);
  const stage = useExperienceStore((s) => s.stage);
  const chapter = useExperienceStore((s) => s.chapter);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);
  const toggleWorldMode = useExperienceStore((s) => s.toggleWorldMode);
  const setChapter = useExperienceStore((s) => s.setChapter);
  const toggleSound = useExperienceStore((s) => s.toggleSound);
  const replayEpisode = useExperienceStore((s) => s.replayEpisode);
  const setCvOpen = useExperienceStore((s) => s.setCvOpen);
  const setGameOpen = useExperienceStore((s) => s.setGameOpen);
  const openContact = useExperienceStore((s) => s.openContact);

  const isStory = worldMode === 'story';

  const handleSound = () => {
    soundEngine.unlock();
    const next = !soundEnabled;
    toggleSound();
    if (next) soundEngine.playPop(520);
  };

  const handleWorldToggle = () => {
    soundEngine.unlock();
    if (soundEnabled) soundEngine.playWhoosh();
    toggleWorldMode();
  };

  return (
    <header className="no-print pointer-events-none fixed inset-x-0 top-0 z-40 px-4 py-3 sm:px-6 sm:py-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        {/* Clean Typographic Wordmark */}
        <button
          onClick={() => {
            if (soundEnabled) soundEngine.playPop(460);
            if (!isStory) toggleWorldMode();
            else replayEpisode();
          }}
          className={`pointer-events-auto rounded-full border-2 px-4 py-2 text-left shadow-card transition ${
            isStory
              ? 'border-[#261C17] bg-[#FAF6F0] text-[#18211C] hover:bg-[#F2CC8F]'
              : 'border-[#DED6C9] bg-[#FAF6F0] text-[#1F2421] hover:bg-[#F2EBE0]'
          }`}
        >
          <span className="block font-display text-sm font-semibold leading-none tracking-tight">
            Gladys Mwake
          </span>
          <span className="mt-0.5 block text-[10px] leading-none text-[#5E7B6A]">
            {isStory ? '3D Studio' : 'Portfolio'}
          </span>
        </button>

        {/* Chapter Switcher (conversing mode) */}
        {isStory && stage === 'conversing' && (
          <nav
            aria-label="Room chapters"
            className="pointer-events-auto hidden items-center gap-1 rounded-full border-2 border-[#261C17] bg-[#FAF6F0] p-1 shadow-card md:flex"
          >
            {STORY_CHAPTERS.map((ch) => {
              const active = chapter === ch.id;
              return (
                <button
                  key={ch.id}
                  onClick={() => {
                    if (soundEnabled) soundEngine.playPop(480);
                    setChapter(ch.id);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#1F3A2E] text-[#FAF6F0]'
                      : 'text-[#3B4740] hover:bg-[#EFE7DA] hover:text-[#18211C]'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          {isStory && stage !== 'coding' && (
            <button
              onClick={replayEpisode}
              title="Replay arrival"
              aria-label="Replay arrival"
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#261C17] bg-[#FAF6F0] text-[#18211C] shadow-card transition hover:bg-[#F2CC8F]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={handleSound}
            title={soundEnabled ? 'Mute sound' : 'Turn on sound'}
            aria-label={soundEnabled ? 'Mute sound' : 'Turn on sound'}
            className={`flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-card transition ${
              isStory
                ? 'border-[#261C17] bg-[#FAF6F0] text-[#18211C] hover:bg-[#F2CC8F]'
                : 'border-[#DED6C9] bg-[#FAF6F0] text-[#1F3A2E] hover:bg-[#F2EBE0]'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            onClick={() => setGameOpen(true)}
            title="Play Ship Like Gladys mini-game"
            aria-label="Play Ship Like Gladys mini-game"
            className={`hidden items-center gap-1.5 rounded-full border-2 px-3 py-2 text-xs font-semibold shadow-card transition lg:flex ${
              isStory
                ? 'border-[#261C17] bg-[#F2CC8F] text-[#261C17] hover:bg-[#FAF6F0]'
                : 'border-[#DED6C9] bg-[#F2EBE0] text-[#1F3A2E] hover:bg-[#F2CC8F]'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Play
          </button>

          <button
            onClick={() => openContact('meetup')}
            className={`hidden items-center gap-1.5 rounded-full border-2 px-3 py-2 text-xs font-semibold shadow-card transition sm:flex ${
              isStory
                ? 'border-[#261C17] bg-[#FAF6F0] text-[#18211C] hover:bg-[#F2CC8F]'
                : 'border-[#DED6C9] bg-[#FAF6F0] text-[#1F3A2E] hover:bg-[#E5ECE6]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Meet
          </button>

          <button
            onClick={() => setCvOpen(true)}
            className={`hidden items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-xs font-semibold shadow-card transition sm:flex ${
              isStory
                ? 'border-[#261C17] bg-[#FAF6F0] text-[#18211C] hover:bg-[#F2CC8F]'
                : 'border-[#DED6C9] bg-[#FAF6F0] text-[#1F3A2E] hover:bg-[#F2EBE0]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            CV
          </button>

          <button
            onClick={handleWorldToggle}
            className={`flex items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-xs font-bold shadow-soft transition ${
              isStory
                ? 'border-[#261C17] bg-[#1F3A2E] text-[#FAF6F0] hover:bg-[#2E5443]'
                : 'border-[#1F3A2E] bg-[#1F3A2E] text-[#FAF6F0] hover:bg-[#2E5443]'
            }`}
          >
            {isStory ? (
              <>
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Classic View</span>
              </>
            ) : (
              <>
                <Box className="h-3.5 w-3.5" />
                <span>3D Room</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
