export type ProjectId = 'mindbloom' | 'careercompass' | 'housecom';

export interface ArchitectureNode {
  id: string;
  label: string;
  detail: string;
  layer: 'client' | 'api' | 'data' | 'privacy';
}

export interface ProjectCaseStudy {
  id: ProjectId;
  title: string;
  subtitle: string;
  role: string;
  badge: string;
  featured?: boolean;
  summary: string;
  accentColor: string;
  techStack: string[];
  problem: string;
  idea: string;
  myRole: string[];
  architectureSummary: string;
  architectureNodes: ArchitectureNode[];
  challenges: string;
  outcome: string;
  nextIteration: string;
  statusNote?: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface MilestoneItem {
  id: string;
  period: string;
  title: string;
  org: string;
  category: 'Education' | 'Software Engineering' | 'Programme' | 'IP Filing';
  description: string;
}

export interface SkillGroup {
  category: string;
  items: { name: string; note?: string }[];
}

export const PROFILE = {
  name: 'Gladys Mwake',
  firstName: 'Gladys',
  tagline: 'Software developer working on backend systems and UI/UX design.',
  headline: 'Backend Development · UI/UX Design · Software Engineering',
  location: 'Mombasa, Kenya',
  email: 'gladysk2004@gmail.com',
  phone: '0757856350',
  github: 'https://github.com/gladysmwake',
  linkedin: 'https://linkedin.com/in/kodi-gladys-207a95280',
  summary:
    'I studied Information Technology at the Technical University of Mombasa and learned software engineering at Moringa School. I enjoy both sides of building software: designing clean, thoughtful interfaces and writing the backend logic, APIs, and databases that make them reliable.',
  aboutParagraphs: [
    'Most people pick either design or backend. I genuinely love both. I like mapping out user flows, spacing, and how a screen feels to use, and then turning around to structure the database tables, auth rules, and API routes behind it.',
    'My IT degree at TUM gave me my computing foundations, and learning software engineering at Moringa School sharpened how I write, ship, and collaborate on real codebases.',
    'Right now most of my independent work goes into MindBloom, a mental wellness app I founded for young people in Africa. Building it has forced me to care about privacy, clear UX, and practical backend architecture all at the same time.',
  ],
  highlights: [
    {
      index: '01',
      title: 'Backend systems',
      body: 'APIs, auth flows, relational databases, and clean application logic with Python, Node.js, FastAPI, SQL, and Supabase.',
    },
    {
      index: '02',
      title: 'UI/UX design',
      body: 'Layouts, readable hierarchy, user flows, and responsive interfaces that feel easy and calm to use on both web and mobile.',
    },
    {
      index: '03',
      title: 'End-to-end ownership',
      body: 'With MindBloom, I handle product decisions from user research and wireframes through data models and implementation.',
    },
    {
      index: '04',
      title: 'Context that matters',
      body: 'Based in Mombasa, Kenya, building software shaped by real local needs and everyday usability.',
    },
  ],
  languages: ['English', 'Kiswahili'],
  availability: 'Open to junior software engineering, backend & UI/UX roles',
  howIThink: [
    {
      label: 'Before I code',
      title: 'Sketch the human moment first',
      body: 'Who is tapping this screen at 11pm? What feels stressful or confusing? I draw the flow on paper or Figma before opening a single editor tab.',
    },
    {
      label: 'Under the hood',
      title: 'Data shapes everything',
      body: 'Once the screen feels right, I map out the tables, auth checks, and edge cases. Bad database modeling always leaks into bad UX later.',
    },
    {
      label: 'My superpower & flaw',
      title: '47 ideas at once, learning to ship v1',
      body: 'I am endlessly curious about how products could work better. Building MindBloom taught me to protect scope, test assumptions early, and actually finish things.',
    },
  ],
  quickFacts: [
    { label: 'Based in', value: 'Mombasa, Kenya' },
    { label: 'Loves building', value: 'Backend APIs & calm UI/UX' },
    { label: 'Trained at', value: 'TUM (IT) & Moringa (Software Eng.)' },
    { label: 'Working habit', value: 'Late-night code + messy hair + warm mug' },
  ],
};

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'mindbloom',
    title: 'MindBloom',
    subtitle: 'Digital mental wellness platform for African youth',
    role: 'Founder & Developer',
    badge: 'Flagship',
    featured: true,
    summary:
      'A mental wellness app designed to feel warm and approachable rather than clinical. Built with careful UX flows on the front and privacy-first data handling on the back.',
    accentColor: '#2E6F52',
    techStack: ['React Native / Expo', 'Node.js', 'TypeScript', 'Supabase', 'SQL', 'UI/UX Design'],
    problem:
      'Stigma, cost, and generic apps make mental wellness support hard for many young people to actually stick with.',
    idea:
      'Build a calm, culturally relevant app for daily check-ins, private journaling, community connection, and optional guided reflection.',
    myRole: [
      'Designed the core user flows, visual tone, and navigation structure for an approachable mobile experience.',
      'Defined backend requirements for authentication, relational database tables, and API endpoints.',
      'Built across React Native / Expo, Node.js, TypeScript, and Supabase (Auth + SQL).',
      'Set strict privacy and consent boundaries around personal entries and AI-assisted prompts.',
    ],
    architectureSummary:
      'Requests move from the Expo app through a typed Node.js/TypeScript service layer with authentication and consent checks before reading or writing to Supabase.',
    architectureNodes: [
      {
        id: 'client',
        label: 'Mobile UI / UX',
        detail: 'React Native / Expo screens for check-ins, journaling, and community.',
        layer: 'client',
      },
      {
        id: 'api',
        label: 'API & Logic',
        detail: 'Node.js + TypeScript endpoints, validation, and request handling.',
        layer: 'api',
      },
      {
        id: 'data',
        label: 'Auth & Database',
        detail: 'Supabase Auth and SQL schema with row-level access rules.',
        layer: 'data',
      },
      {
        id: 'privacy',
        label: 'Privacy Controls',
        detail: 'Consent-first boundaries and minimal data storage for sensitive notes.',
        layer: 'privacy',
      },
    ],
    challenges:
      'Deciding what belongs in v1 vs later, while keeping both the interface gentle and the backend safe for sensitive user data.',
    outcome:
      'Live web prototype deployed on Vercel alongside documented backend architecture and a pending KIPI utility model filing.',
    nextIteration:
      'Finish end-to-end encrypted journal flows, expand automated API tests, and run usability sessions with students.',
    statusNote:
      'KIPI utility model application filed 19 November 2026 (invitation to correct formal defects dated 30 November 2026). Pending, not yet granted.',
    liveUrl: 'https://mindbloom-app-two.vercel.app/',
    githubUrl: 'https://github.com/gladysmwake',
  },
  {
    id: 'careercompass',
    title: 'CareerCompass',
    subtitle: 'Career development & opportunity platform',
    role: 'Team Developer',
    badge: 'Team Project',
    summary:
      'A collaborative web app helping early-career candidates manage CVs, review feedback, and track relevant job openings in one place.',
    accentColor: '#C97A4A',
    techStack: ['React', 'TypeScript', 'UI/UX', 'Git & GitHub', 'REST APIs'],
    problem:
      'Early-career applicants often lose track of tailored CVs and relevant roles across scattered spreadsheets and job boards.',
    idea:
      'Group CV management, guided feedback, and job discovery inside a single structured dashboard.',
    myRole: [
      'Planned features and broke down tasks with teammates using Git and GitHub pull-request workflows.',
      'Contributed to React components, interface layout, and REST API planning.',
      'Helped shape the user flow around CV uploads and opportunity browsing.',
    ],
    architectureSummary:
      'Modular React interface connected to CV and opportunity endpoints via shared REST API contracts.',
    architectureNodes: [
      {
        id: 'ui',
        label: 'React Interface',
        detail: 'Clean CV dashboard, feedback panels, and role listings.',
        layer: 'client',
      },
      {
        id: 'workflow',
        label: 'Team Workflow',
        detail: 'Feature branches, code reviews, and shared API specs on GitHub.',
        layer: 'api',
      },
      {
        id: 'data',
        label: 'CV & Job Data',
        detail: 'Structured records supporting search and AI-assisted CV checks.',
        layer: 'data',
      },
    ],
    challenges:
      'Keeping styling, naming conventions, and merges clean while multiple developers worked in parallel.',
    outcome:
      'Sharpened collaborative Git habits, component reuse, and API coordination.',
    nextIteration:
      'Add clearer demo screenshots and link directly to individual pull requests.',
    githubUrl: 'https://github.com/gladysmwake',
  },
  {
    id: 'housecom',
    title: 'HouseCom',
    subtitle: 'Coastal Kenya rental discovery concept',
    role: 'Co-owner',
    badge: 'Venture',
    summary:
      'A rental platform concept aimed at making house hunting and everyday landlord-tenant coordination simpler in coastal Kenya.',
    accentColor: '#3E5B6B',
    techStack: ['Product Design', 'UX Flows', 'Database Modelling', 'Web Architecture'],
    problem:
      'Searching for verified rentals and handling housing details around the coast is often messy and word-of-mouth.',
    idea:
      'Organize listings, filters, and inquiries into a clear digital experience built for local renters and caretakers.',
    myRole: [
      'Co-own the concept and map out real coastal housing pain points into digital workflows.',
      'Shape early UX flows and listing discovery layouts.',
      'Outline relational data models for properties, units, and inquiries.',
    ],
    architectureSummary:
      'Structured property and unit records backing location filters and simple inquiry tracking.',
    architectureNodes: [
      {
        id: 'discover',
        label: 'Listing UX',
        detail: 'Readable cards and straightforward filters for local areas.',
        layer: 'client',
      },
      {
        id: 'coord',
        label: 'Inquiry Flow',
        detail: 'Direct, organized communication between renters and managers.',
        layer: 'api',
      },
      {
        id: 'records',
        label: 'Property Schema',
        detail: 'Normalized tables for listings, units, pricing, and status.',
        layer: 'data',
      },
    ],
    challenges:
      'Simplifying offline, informal rental habits into clear steps that anyone can use on a phone.',
    outcome:
      'Concept and early architecture shaped around practical coastal housing workflows.',
    nextIteration:
      'Validate MVP screens with local renters before locking in the build.',
    githubUrl: 'https://github.com/gladysmwake',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Backend & APIs',
    items: [
      { name: 'Node.js' },
      { name: 'FastAPI' },
      { name: 'REST APIs' },
      { name: 'API Integration' },
    ],
  },
  {
    category: 'UI/UX & Frontend',
    items: [
      { name: 'UI/UX Design' },
      { name: 'React' },
      { name: 'React Native / Expo' },
      { name: 'Tailwind CSS' },
      { name: 'HTML5 & CSS3' },
    ],
  },
  {
    category: 'Languages',
    items: [
      { name: 'Python' },
      { name: 'JavaScript' },
      { name: 'TypeScript', note: 'growing' },
    ],
  },
  {
    category: 'Databases & Auth',
    items: [
      { name: 'SQL' },
      { name: 'MySQL' },
      { name: 'SQLite' },
      { name: 'Supabase & Auth' },
    ],
  },
  {
    category: 'Tools & Workflow',
    items: [
      { name: 'Git & GitHub' },
      { name: 'Postman' },
      { name: 'Beekeeper Studio' },
      { name: 'Figma' },
      { name: 'Database Design' },
    ],
  },
];

export const MILESTONES: MilestoneItem[] = [
  {
    id: 'moringa',
    period: '2026',
    title: 'Software Engineering',
    org: 'Moringa School',
    category: 'Software Engineering',
    description:
      'Learned software engineering hands-on: backend logic, full-stack web development, version control, debugging, and shipping projects collaboratively.',
  },
  {
    id: 'tum',
    period: '2022 - 2026',
    title: 'BSc in Information Technology',
    org: 'Technical University of Mombasa (TUM)',
    category: 'Education',
    description:
      'Core foundations in programming, databases, networking, systems analysis, and software design.',
  },
  {
    id: 'kipi',
    period: 'Nov 2026',
    title: 'MindBloom Utility Model Filing',
    org: 'Kenya Industrial Property Institute (KIPI)',
    category: 'IP Filing',
    description:
      'Application filed on 19 Nov 2026, with an invitation to correct formal defects dated 30 Nov 2026. Currently pending (not a granted patent).',
  },
  {
    id: 'ifrc',
    period: 'Programme',
    title: 'Limitless Peace Programme',
    org: 'IFRC',
    category: 'Programme',
    description:
      'Community-focused leadership and peacebuilding programme alongside my technical studies.',
  },
];

export type ChapterId = 'welcome' | 'about' | 'projects' | 'journey' | 'contact';
export type SpeakerId = 'gladys' | 'visitor';

export interface DialogueLine {
  speaker: SpeakerId;
  text: string;
  gladysMood?: 'wave' | 'talk' | 'pointDesk' | 'pointShelf' | 'window';
  visitorMood?: 'sit' | 'ask' | 'nod' | 'lookDesk' | 'lookShelf' | 'wave';
}

export interface StoryChapter {
  id: ChapterId;
  number: string;
  label: string;
  station: string;
  title: string;
  subline: string;
  lines: DialogueLine[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'welcome',
    number: '01',
    label: 'Welcome',
    station: 'The Studio',
    title: 'Come on in',
    subline: 'Backend development · UI/UX design · Moringa & TUM',
    cameraPos: [1.55, 1.88, 3.65],
    cameraTarget: [-0.08, 1.05, -0.58],
    lines: [
      {
        speaker: 'gladys',
        text: "Oh hi, come in! Don't mind the mug tower or the messy hair, I was halfway through tracing an auth bug. Pull up that chair right next to me.",
        gladysMood: 'wave',
        visitorMood: 'nod',
      },
      {
        speaker: 'visitor',
        text: "Honestly feels like a real studio. So what's the quick story on you?",
        gladysMood: 'talk',
        visitorMood: 'ask',
      },
      {
        speaker: 'gladys',
        text: "I usually have about 47 product ideas in my head, half of them about clean interfaces and the other half about how the API and SQL tables should handle them. Want to try my little 30-second game too?",
        gladysMood: 'talk',
        visitorMood: 'nod',
      },
    ],
  },
  {
    id: 'about',
    number: '02',
    label: 'About',
    station: 'The Desk',
    title: 'Design & Backend',
    subline: 'APIs · Databases · Clean user flows',
    cameraPos: [1.92, 1.84, 1.98],
    cameraTarget: [-0.52, 1.04, -0.95],
    lines: [
      {
        speaker: 'visitor',
        text: "Most devs pick either design or backend. How do you think about doing both?",
        gladysMood: 'talk',
        visitorMood: 'ask',
      },
      {
        speaker: 'gladys',
        text: "To me they are the same conversation. I sketch the user flow and spacing first, then design the SQL schema, auth rules, and API routes that actually support it.",
        gladysMood: 'pointDesk',
        visitorMood: 'lookDesk',
      },
      {
        speaker: 'gladys',
        text: "It stops features from feeling tacked on. Every button on screen has a real reason to exist in the database.",
        gladysMood: 'talk',
        visitorMood: 'nod',
      },
    ],
  },
  {
    id: 'projects',
    number: '03',
    label: 'Projects',
    station: 'The Monitors',
    title: 'My Projects',
    subline: 'MindBloom · CareerCompass · HouseCom',
    cameraPos: [0.32, 1.56, 1.48],
    cameraTarget: [-0.58, 1.15, -1.45],
    lines: [
      {
        speaker: 'visitor',
        text: "What's on that second monitor? MindBloom?",
        gladysMood: 'pointDesk',
        visitorMood: 'lookDesk',
      },
      {
        speaker: 'gladys',
        text: "Yes! MindBloom is the mental wellness app I founded for young people in Africa. Click any project button below to open the full UI and backend breakdown.",
        gladysMood: 'pointDesk',
        visitorMood: 'nod',
      },
      {
        speaker: 'gladys',
        text: "You can also check CareerCompass, a team project I collaborated on, and HouseCom for coastal Kenya rentals.",
        gladysMood: 'talk',
        visitorMood: 'ask',
      },
    ],
  },
  {
    id: 'journey',
    number: '04',
    label: 'Background',
    station: 'The Shelf',
    title: 'Study & Milestones',
    subline: 'TUM (BSc IT) · Moringa (Software Engineering) · KIPI',
    cameraPos: [0.95, 1.9, 2.55],
    cameraTarget: [-1.85, 1.05, -0.35],
    lines: [
      {
        speaker: 'visitor',
        text: "Where did you learn all of this?",
        gladysMood: 'pointShelf',
        visitorMood: 'lookShelf',
      },
      {
        speaker: 'gladys',
        text: "I built my computing base studying BSc Information Technology at TUM, then learned Software Engineering hands-on at Moringa School.",
        gladysMood: 'pointShelf',
        visitorMood: 'nod',
      },
      {
        speaker: 'gladys',
        text: "I also took part in the IFRC Limitless Peace programme, and filed a pending utility model application for MindBloom with KIPI in November 2026.",
        gladysMood: 'talk',
        visitorMood: 'nod',
      },
    ],
  },
  {
    id: 'contact',
    number: '05',
    label: 'Contact',
    station: 'The Window',
    title: 'Say Hello',
    subline: 'Mombasa, Kenya · gladysk2004@gmail.com',
    cameraPos: [0.65, 1.86, 2.85],
    cameraTarget: [0.75, 1.24, -1.1],
    lines: [
      {
        speaker: 'visitor',
        text: "Okay, I get how you think now. How do we actually grab coffee or talk about a role?",
        gladysMood: 'window',
        visitorMood: 'ask',
      },
      {
        speaker: 'gladys',
        text: "Hit 'Let's Meet' below! You can send a real message straight to my inbox or pick a time for a coffee chat or 30-minute call. Would love to hear what you're building.",
        gladysMood: 'wave',
        visitorMood: 'wave',
      },
    ],
  },
];
