import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, Github, ShieldCheck, Layers, Lightbulb, AlertCircle, ExternalLink } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import { useExperienceStore } from '../store/useExperienceStore';

export function ProjectDrawer() {
  const activeProjectId = useExperienceStore((s) => s.activeProjectId);
  const openProject = useExperienceStore((s) => s.openProject);

  const project = PROJECTS.find((p) => p.id === activeProjectId);

  return (
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => openProject(null)}
            className="fixed inset-0 z-50 bg-[#14271F]/50 backdrop-blur-sm"
          />

          <motion.aside
            key="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col overflow-y-auto bg-[#FAF6F0] text-[#1F2421] shadow-2xl"
          >
              {/* Header */}
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#DED6C9] bg-[#FAF6F0] px-6 py-5">
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#FAF6F0]"
                    style={{ backgroundColor: project.accentColor }}
                  >
                    {project.badge}
                  </span>
                  <span className="text-xs font-medium text-[#5E7B6A]">{project.role}</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#1F3A2E] sm:text-3xl">
                  {project.title}
                </h2>
                <p className="mt-0.5 text-sm text-[#4F5953]">{project.subtitle}</p>
              </div>

              <button
                onClick={() => openProject(null)}
                aria-label="Close case study"
                className="rounded-full border border-[#1F3A2E]/15 p-2 text-[#1F3A2E] transition hover:bg-[#F2EBE0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-6 px-6 py-6">
              {/* Tech tags */}
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[#1F3A2E]/15 bg-[#F2EBE0] px-3 py-1 font-mono text-[11px] font-medium text-[#1F3A2E]"
                  >
                    {t}
                  </span>
                ))}
              </div>

              {/* Problem & Idea */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#1F3A2E]/10 bg-[#F2EBE0]/65 p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C97A4A]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    The Problem
                  </p>
                  <p className="text-sm leading-relaxed text-[#1F2421]">{project.problem}</p>
                </div>

                <div className="rounded-2xl border border-[#1F3A2E]/10 bg-[#D7E2D9]/45 p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1F3A2E]">
                    <Lightbulb className="h-3.5 w-3.5" />
                    The Idea
                  </p>
                  <p className="text-sm leading-relaxed text-[#1F2421]">{project.idea}</p>
                </div>
              </div>

              {/* Interactive System Architecture */}
              <section className="rounded-2xl border border-[#1F3A2E]/15 bg-[#1F3A2E] p-5 text-[#FAF6F0]">
                <div className="mb-3 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#F2CC8F]" />
                  <h3 className="font-display text-lg font-semibold">System Architecture</h3>
                </div>
                <p className="mb-4 text-xs leading-relaxed text-[#D7E2D9]">
                  {project.architectureSummary}
                </p>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {project.architectureNodes.map((node, i) => (
                    <div
                      key={node.id}
                      className="rounded-xl border border-[#FAF6F0]/15 bg-[#FAF6F0]/10 p-3"
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#F2CC8F]">
                          0{i + 1} · {node.layer}
                        </span>
                        {i < project.architectureNodes.length - 1 && (
                          <ArrowRight className="h-3 w-3 text-[#D7E2D9]/60" />
                        )}
                      </div>
                      <p className="text-sm font-bold text-[#FAF6F0]">{node.label}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#D7E2D9]/90">{node.detail}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* My Role */}
              <section>
                <h3 className="mb-2 font-display text-lg font-semibold text-[#1F3A2E]">
                  My Contributions
                </h3>
                <ul className="space-y-2">
                  {project.myRole.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#1F2421]">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C97A4A]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Challenges / Outcome / Next */}
              <div className="space-y-3 border-t border-[#1F3A2E]/10 pt-4 text-sm">
                <p>
                  <strong className="text-[#1F3A2E]">Challenges &amp; trade-offs:</strong>{' '}
                  <span className="text-[#4F5953]">{project.challenges}</span>
                </p>
                <p>
                  <strong className="text-[#1F3A2E]">Current outcome:</strong>{' '}
                  <span className="text-[#4F5953]">{project.outcome}</span>
                </p>
                <p>
                  <strong className="text-[#1F3A2E]">Next iteration:</strong>{' '}
                  <span className="text-[#4F5953]">{project.nextIteration}</span>
                </p>
              </div>

              {/* Accurate Status Note (e.g., KIPI Utility Model) */}
              {project.statusNote && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#C97A4A]/35 bg-[#F2CC8F]/30 p-4 text-xs leading-relaxed text-[#1F2421]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C97A4A]" />
                  <span>{project.statusNote}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-5 py-2.5 text-sm font-bold text-[#261C17] transition hover:bg-[#FAF6F0]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Live App
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1F3A2E] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition hover:bg-[#2E5443]"
                  >
                    <Github className="h-4 w-4" />
                    Visit GitHub Profile
                  </a>
                )}
                <button
                  onClick={() => openProject(null)}
                  className="rounded-full border border-[#1F3A2E]/20 px-5 py-2.5 text-sm font-semibold text-[#1F3A2E] transition hover:bg-[#F2EBE0]"
                >
                  Back to Portfolio
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
