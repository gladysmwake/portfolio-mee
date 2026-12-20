import { motion } from 'framer-motion';
import {
  Box,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  MapPin,
  FileText,
  Layers,
  GraduationCap,
  Gamepad2,
  Calendar,
} from 'lucide-react';
import { MILESTONES, PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolio';
import { useExperienceStore } from '../store/useExperienceStore';

export function ClassicPortfolio() {
  const setWorldMode = useExperienceStore((s) => s.setWorldMode);
  const openProject = useExperienceStore((s) => s.openProject);
  const setCvOpen = useExperienceStore((s) => s.setCvOpen);
  const setGameOpen = useExperienceStore((s) => s.setGameOpen);
  const openContact = useExperienceStore((s) => s.openContact);

  return (
    <div className="paper-grain min-h-screen bg-[#FAF6F0] text-[#18211C]">
      {/* HERO */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-8 sm:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="grid items-end gap-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-8">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#CBD8CD] bg-[#E5ECE6] px-3.5 py-1 text-xs font-medium text-[#1F3A2E]">
              <span className="h-2 w-2 rounded-full bg-[#2E6F52]" />
              {PROFILE.availability}
            </p>

            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#1F3A2E] sm:text-6xl">
              Hi, I&apos;m {PROFILE.firstName}.
              <span className="mt-2 block text-[#C97A4A]">
                Backend systems &amp; UI/UX design.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#46514B] sm:text-lg">
              {PROFILE.summary}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => setWorldMode('story')}
                className="flex items-center gap-2 rounded-full bg-[#1F3A2E] px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-soft transition hover:bg-[#2E5443]"
              >
                <Box className="h-4 w-4 text-[#F2CC8F]" />
                Visit 3D Room
              </button>

              <button
                onClick={() => setGameOpen(true)}
                className="flex items-center gap-2 rounded-full border border-[#261C17]/20 bg-[#F2CC8F] px-5 py-3 text-sm font-semibold text-[#261C17] transition hover:bg-[#FAF6F0]"
              >
                <Gamepad2 className="h-4 w-4" />
                Play Mini-Game
              </button>

              <button
                onClick={() => setCvOpen(true)}
                className="flex items-center gap-2 rounded-full border border-[#CFC6B8] bg-[#F2EBE0] px-5 py-3 text-sm font-semibold text-[#18211C] transition hover:bg-[#E5ECE6]"
              >
                <FileText className="h-4 w-4" />
                View &amp; Print CV
              </button>

              <a
                href="#projects"
                className="flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold text-[#1F3A2E] underline-offset-4 hover:underline"
              >
                Projects
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Snapshot */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl bg-[#1F3A2E] p-6 text-[#FAF6F0] shadow-soft">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#F2CC8F]">
                At a glance
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#E7EFE9]">
                {PROFILE.headline}
              </p>
              <div className="mt-5 space-y-2.5 border-t border-[#FAF6F0]/15 pt-4 text-xs text-[#D7E2D9]">
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#F2CC8F]" />
                  {PROFILE.location}
                </p>
                <p className="flex items-center gap-2">
                  <GraduationCap className="h-3.5 w-3.5 text-[#F2CC8F]" />
                  TUM (BSc IT) · Moringa (Software Engineering)
                </p>
                <p className="flex items-center gap-2">
                  <Layers className="h-3.5 w-3.5 text-[#F2CC8F]" />
                  APIs, SQL, auth &amp; clean interface design
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* FOCUS AREAS */}
      <section className="border-y border-[#E2DACD] bg-[#F2EBE0]">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {PROFILE.highlights.map((item) => (
            <div key={item.index} className="space-y-1.5">
              <span className="font-mono text-xs font-semibold text-[#C97A4A]">{item.index}</span>
              <h3 className="font-display text-lg font-semibold text-[#1F3A2E]">{item.title}</h3>
              <p className="text-xs leading-relaxed text-[#46514B]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW I THINK (70% Gladys personality & mindset) */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C97A4A]">
              How I think
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#1F3A2E] sm:text-4xl">
              The person behind the code
            </h2>
          </div>
          <button
            onClick={() => setGameOpen(true)}
            className="flex items-center gap-2 rounded-full border border-[#261C17] bg-[#F2CC8F] px-4 py-2 text-xs font-bold text-[#261C17] hover:bg-[#1F3A2E] hover:text-[#FAF6F0]"
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Play: Help MindBloom Bloom
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {PROFILE.howIThink.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-[#DED6C9] bg-[#FAF6F0] p-6 shadow-sm"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C97A4A]">
                {item.label}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#1F3A2E]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#46514B]">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl border border-[#DED6C9] bg-[#F2EBE0] p-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROFILE.quickFacts.map((fact) => (
            <div key={fact.label}>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#5E7B6A]">
                {fact.label}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#1F3A2E]">{fact.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C97A4A]">
              Selected work
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#1F3A2E] sm:text-4xl">
              Projects
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#54625A]">
            Select any project to read the breakdown, my role, and how the UI and backend connect.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              onClick={() => openProject(project.id)}
              className={`group flex flex-col justify-between rounded-3xl border border-[#DED6C9] bg-[#FAF6F0] p-6 text-left shadow-card transition hover:-translate-y-0.5 hover:border-[#1F3A2E]/40 hover:shadow-soft ${
                project.featured ? 'md:col-span-2 bg-[#F1F5F2]' : ''
              }`}
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className="rounded-full px-3 py-1 text-[11px] font-semibold text-[#FAF6F0]"
                    style={{ backgroundColor: project.accentColor }}
                  >
                    {project.badge}
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-[#5E7B6A] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1F3A2E]" />
                </div>

                <h3 className="font-display text-2xl font-semibold text-[#1F3A2E]">{project.title}</h3>
                <p className="mt-1 text-xs font-semibold text-[#5E7B6A]">{project.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#46514B]">{project.summary}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, project.featured ? 6 : 4).map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[#D8D0C2] bg-[#FAF6F0] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#1F3A2E]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1F3A2E] px-3 py-1 text-[11px] font-semibold text-[#FAF6F0] hover:bg-[#2E5443]"
                  >
                    Live App
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ABOUT & SKILLS */}
      <section className="border-y border-[#E2DACD] bg-[#F2EBE0]">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C97A4A]">
              About
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#1F3A2E]">
              Design &amp; backend
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#46514B]">
              {PROFILE.aboutParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C97A4A]">
              Skills
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#1F3A2E]">
              Tools I work with
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.category}
                  className="rounded-2xl border border-[#DED6C9] bg-[#FAF6F0] p-4"
                >
                  <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#1F3A2E]">
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item.name}
                        className="rounded-full bg-[#E5ECE6] px-2.5 py-1 text-xs font-medium text-[#1F3A2E]"
                      >
                        {item.name}
                        {item.note && (
                          <span className="ml-1 text-[10px] italic text-[#54625A]">
                            ({item.note})
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EDUCATION & MILESTONES */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C97A4A]">
          Background
        </p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#1F3A2E] sm:text-4xl">
          Education &amp; milestones
        </h2>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {MILESTONES.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-[#DED6C9] bg-[#FAF6F0] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#F2EBE0] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#C97A4A]">
                  {m.category}
                </span>
                <span className="font-mono text-xs text-[#5E7B6A]">{m.period}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold text-[#1F3A2E]">{m.title}</h3>
              <p className="text-xs font-semibold text-[#5E7B6A]">{m.org}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#46514B]">{m.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <footer className="bg-[#1F3A2E] text-[#FAF6F0]">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#F2CC8F]">
                Contact
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
                Let&apos;s build something together.
              </h2>
              <p className="mt-2 max-w-lg text-sm text-[#D7E2D9]">
                Available for junior software engineering, backend development, and UI/UX design
                opportunities in Kenya or remote.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => openContact('meetup')}
                className="flex items-center gap-2 rounded-full bg-[#F2CC8F] px-5 py-2.5 text-sm font-bold text-[#18211C] hover:bg-[#FAF6F0]"
              >
                <Calendar className="h-4 w-4" />
                Book a Meetup
              </button>
              <button
                onClick={() => openContact('message')}
                className="flex items-center gap-2 rounded-full border border-[#FAF6F0]/35 px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:bg-[#FAF6F0]/10"
              >
                <Mail className="h-4 w-4" />
                Send Message
              </button>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-[#FAF6F0]/25 px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:bg-[#FAF6F0]/10"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-[#FAF6F0]/25 px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:bg-[#FAF6F0]/10"
              >
                <Linkedin className="h-4 w-4" />
                LinkedIn
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#FAF6F0]/15 pt-6 text-xs text-[#D7E2D9]">
            <p>© {new Date().getFullYear()} {PROFILE.name}</p>
            <button
              onClick={() => setWorldMode('story')}
              className="flex items-center gap-1.5 text-[#F2CC8F] hover:underline"
            >
              <Box className="h-3.5 w-3.5" />
              Open 3D Room
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
