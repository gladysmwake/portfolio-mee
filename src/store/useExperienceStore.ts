import { create } from 'zustand';
import { ChapterId, ProjectId, STORY_CHAPTERS } from '../data/portfolio';

export type WorldMode = 'story' | 'classic';
export type ContactTab = 'message' | 'meetup';

export type EpisodeStage =
  | 'coding'
  | 'doorbell'
  | 'walkingToDoor'
  | 'visitorEnters'
  | 'pullingChair'
  | 'conversing';

interface ExperienceState {
  worldMode: WorldMode;
  stage: EpisodeStage;
  chapter: ChapterId;
  lineIndex: number;
  soundEnabled: boolean;
  activeProjectId: ProjectId | null;
  cvOpen: boolean;
  gameOpen: boolean;
  gameCompleted: boolean;
  celebrating: boolean;
  contactOpen: boolean;
  contactTab: ContactTab;

  setWorldMode: (mode: WorldMode) => void;
  toggleWorldMode: () => void;
  setStage: (stage: EpisodeStage) => void;
  ringDoorbell: () => void;
  skipToConversation: () => void;
  replayEpisode: () => void;
  setChapter: (chapter: ChapterId) => void;
  setLineIndex: (index: number) => void;
  nextLineOrChapter: () => void;
  prevLineOrChapter: () => void;
  nextChapter: () => void;
  prevChapter: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  openProject: (id: ProjectId | null) => void;
  setCvOpen: (open: boolean) => void;
  setGameOpen: (open: boolean) => void;
  markGameCompleted: () => void;
  setCelebrating: (celebrating: boolean) => void;
  openContact: (tab?: ContactTab) => void;
  closeContact: () => void;
  setContactTab: (tab: ContactTab) => void;
}

const chapterOrder = STORY_CHAPTERS.map((c) => c.id);

export const useExperienceStore = create<ExperienceState>((set, get) => ({
  worldMode: 'story',
  stage: 'coding',
  chapter: 'welcome',
  lineIndex: 0,
  soundEnabled: false,
  activeProjectId: null,
  cvOpen: false,
  gameOpen: false,
  gameCompleted: false,
  celebrating: false,
  contactOpen: false,
  contactTab: 'message',

  setWorldMode: (worldMode) => set({ worldMode }),
  toggleWorldMode: () =>
    set((state) => ({
      worldMode: state.worldMode === 'story' ? 'classic' : 'story',
    })),

  setStage: (stage) => set({ stage }),

  ringDoorbell: () => {
    if (get().stage !== 'coding') return;
    set({
      stage: 'doorbell',
      chapter: 'welcome',
      lineIndex: 0,
      soundEnabled: true,
    });
  },

  skipToConversation: () =>
    set({
      stage: 'conversing',
      chapter: 'welcome',
      lineIndex: 0,
    }),

  replayEpisode: () =>
    set({
      worldMode: 'story',
      stage: 'coding',
      chapter: 'welcome',
      lineIndex: 0,
      activeProjectId: null,
      celebrating: false,
    }),

  setChapter: (chapter) =>
    set({
      stage: 'conversing',
      chapter,
      lineIndex: 0,
    }),

  setLineIndex: (lineIndex) => set({ lineIndex }),

  nextLineOrChapter: () => {
    const { stage, chapter, lineIndex } = get();
    if (stage === 'coding') {
      get().ringDoorbell();
      return;
    }
    if (stage !== 'conversing') {
      set({ stage: 'conversing', lineIndex: 0 });
      return;
    }
    const ch = STORY_CHAPTERS.find((c) => c.id === chapter) || STORY_CHAPTERS[0];
    if (lineIndex < ch.lines.length - 1) {
      set({ lineIndex: lineIndex + 1 });
      return;
    }
    const idx = chapterOrder.indexOf(chapter);
    const nextCh = chapterOrder[(idx + 1) % chapterOrder.length];
    set({ chapter: nextCh, lineIndex: 0 });
  },

  prevLineOrChapter: () => {
    const { chapter, lineIndex } = get();
    if (lineIndex > 0) {
      set({ lineIndex: lineIndex - 1 });
      return;
    }
    const idx = chapterOrder.indexOf(chapter);
    const prevChId = chapterOrder[(idx - 1 + chapterOrder.length) % chapterOrder.length];
    const prevCh = STORY_CHAPTERS.find((c) => c.id === prevChId) || STORY_CHAPTERS[0];
    set({
      stage: 'conversing',
      chapter: prevChId,
      lineIndex: Math.max(0, prevCh.lines.length - 1),
    });
  },

  nextChapter: () => {
    const { stage, chapter } = get();
    if (stage === 'coding') {
      get().ringDoorbell();
      return;
    }
    const idx = chapterOrder.indexOf(chapter);
    const next = chapterOrder[(idx + 1) % chapterOrder.length];
    set({ stage: 'conversing', chapter: next, lineIndex: 0 });
  },

  prevChapter: () => {
    const { chapter } = get();
    const idx = chapterOrder.indexOf(chapter);
    const prev = chapterOrder[(idx - 1 + chapterOrder.length) % chapterOrder.length];
    set({ stage: 'conversing', chapter: prev, lineIndex: 0 });
  },

  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  openProject: (activeProjectId) => set({ activeProjectId }),
  setCvOpen: (cvOpen) => set({ cvOpen }),
  setGameOpen: (gameOpen) => set({ gameOpen }),
  markGameCompleted: () => set({ gameCompleted: true, celebrating: true }),
  setCelebrating: (celebrating) => set({ celebrating }),
  openContact: (tab = 'message') => set({ contactOpen: true, contactTab: tab }),
  closeContact: () => set({ contactOpen: false }),
  setContactTab: (contactTab) => set({ contactTab }),
}));
