import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer } from 'lucide-react';
import { MILESTONES, PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolio';
import { useExperienceStore } from '../store/useExperienceStore';

export function CvModal() {
  const cvOpen = useExperienceStore((s) => s.cvOpen);
  const setCvOpen = useExperienceStore((s) => s.setCvOpen);

  return (
    <AnimatePresence>
      {cvOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCvOpen(false)}
            className="no-print fixed inset-0 z-50 bg-[#14271F]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            className="fixed inset-4 z-50 mx-auto flex max-w-3xl flex-col overflow-hidden rounded-3xl bg-[#FAF6F0] shadow-2xl sm:inset-8"
          >
            {/* Header */}
            <div className="no-print flex items-center justify-between border-b border-[#1F3A2E]/10 bg-[#F2EBE0] px-5 py-3.5">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1F3A2E]">
                  Gladys Mwake CV
                </h2>
                <p className="text-xs text-[#5E7B6A]">Clean ATS layout · save directly as PDF</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 rounded-full bg-[#1F3A2E] px-4 py-1.5 text-xs font-semibold text-[#FAF6F0] hover:bg-[#2E5443]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setCvOpen(false)}
                  aria-label="Close CV preview"
                  className="rounded-full border border-[#1F3A2E]/15 p-1.5 text-[#1F3A2E] hover:bg-[#FAF6F0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Printable CV Content */}
            <div className="overflow-y-auto px-6 py-7 text-sm leading-relaxed text-[#1F2421] sm:px-10">
              <div className="border-b-2 border-[#1F3A2E] pb-4">
                <h1 className="font-display text-3xl font-bold text-[#1F3A2E]">
                  {PROFILE.name.toUpperCase()}
                </h1>
                <p className="mt-1 text-sm font-semibold text-[#C97A4A]">{PROFILE.headline}</p>
                <p className="mt-2 text-xs text-[#4F5953]">
                  {PROFILE.location} · {PROFILE.phone} · {PROFILE.email} · {PROFILE.github}
                </p>
              </div>

              <section className="mt-5">
                <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#1F3A2E]">
                  Professional Profile
                </h3>
                <p className="text-[13px] text-[#353D38]">{PROFILE.summary}</p>
              </section>

              <section className="mt-5">
                <h3 className="mb-2 font-mono text-xs font-bold uppercase tracking-wider text-[#1F3A2E]">
                  Technical Skills
                </h3>
                <div className="space-y-1 text-[13px]">
                  {SKILL_GROUPS.map((g) => (
                    <p key={g.category}>
                      <strong className="text-[#1F3A2E]">{g.category}:</strong>{' '}
                      {g.items.map((i) => (i.note ? `${i.name} (${i.note})` : i.name)).join(', ')}
                    </p>
                  ))}
                </div>
              </section>

              <section className="mt-5">
                <h3 className="mb-2 font-mono text-xs font-bold uppercase tracking-wider text-[#1F3A2E]">
                  Selected Project Experience
                </h3>
                <div className="space-y-3.5">
                  {PROJECTS.map((p) => (
                    <div key={p.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-1">
                        <h4 className="font-bold text-[#1F3A2E]">
                          {p.title} — {p.role}
                        </h4>
                        <span className="text-[11px] font-medium text-[#5E7B6A]">{p.subtitle}</span>
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[12.5px] text-[#353D38]">
                        {p.myRole.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-5">
                <h3 className="mb-2 font-mono text-xs font-bold uppercase tracking-wider text-[#1F3A2E]">
                  Education &amp; Milestones
                </h3>
                <div className="space-y-2 text-[13px]">
                  {MILESTONES.map((m) => (
                    <div key={m.id} className="flex flex-wrap justify-between gap-1">
                      <div>
                        <strong className="text-[#1F3A2E]">{m.org}</strong> — {m.title}
                      </div>
                      <span className="text-xs text-[#5E7B6A]">{m.period}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-5 border-t border-[#1F3A2E]/10 pt-3 text-xs text-[#5E7B6A]">
                <strong className="text-[#1F3A2E]">Languages:</strong> {PROFILE.languages.join(' · ')}
                {'  |  '}References available upon request.
              </section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
