"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  Layers,
  Zap,
  Activity,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { Container } from "@/components/container";
import { GlassCard } from "@/components/glass-card";
import { ProjectLink } from "@/components/motion/project-link";
import { Reveal } from "@/components/motion/reveal";
import { TextReveal } from "@/components/motion/text-reveal";
import { Editable } from "@/components/editor/editable";
import { useEditor } from "@/components/editor/editor-context";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { DesktopFrame } from "./device-frames";

type StudioModule = NonNullable<Project["runtimes"]>[number] & {
  tag: string;
  title: string;
  badge: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
};

const MODULE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  studio: Layers,
  training: Zap,
  datasets: Database,
  evaluation: Activity,
};

export function UltraShowcase({ project }: { project: Project }) {
  const { content } = useEditor();
  const [activeIdx, setActiveIdx] = useState(0);

  const ultraIndex = content.projects.findIndex((p) => p.id === "cataai-ultra");
  const targetProjectPath = ultraIndex !== -1 ? `projects.${ultraIndex}` : "projects.0";

  const modules: StudioModule[] = (project.runtimes ?? []).map((runtime, i) => ({
    ...runtime,
    tag: String(i + 1).padStart(2, "0"),
    title: runtime.label,
    badge: runtime.badge ?? "Desktop workspace",
    highlights: runtime.highlights ?? [],
    icon: MODULE_ICONS[runtime.id] ?? Layers,
  }));
  const activeModule = modules[activeIdx] ?? modules[0];

  const go = (next: number) => {
    const count = modules.length;
    if (count === 0) return;
    setActiveIdx(((next % count) + count) % count);
  };

  if (!activeModule) return null;

  return (
    <>
      {/* Flagship Header Card: LLM Maker */}
      <Container>
        <GlassCard className="mt-4 w-fit max-w-2xl p-5 sm:p-6 md:bg-card/70">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-signal/40 bg-signal/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-signal">
              <Sparkles className="size-3" />
              Local-first LLM workstation
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Desktop + browser studio
            </span>
          </div>

          <Editable path={`${targetProjectPath}.title`} label="CataAI Ultra Title">
            <TextReveal
              as="h2"
              className="text-2xl font-normal tracking-[-0.02em] md:text-3xl"
            >
              {project.title}
            </TextReveal>
          </Editable>

          <Reveal delay={0.1}>
            <Editable
              path={`${targetProjectPath}.summary`}
              label="CataAI Ultra Summary"
              type="textarea"
            >
              <p className="mt-3 text-sm font-light leading-relaxed text-muted-foreground sm:text-base">
                {project.summary ||
                  "CataAI Ultra, shipped as LLM Maker, is a local-first Windows workstation for designing, training, evaluating and exporting small language models with a visual architecture canvas, percentage-based WSD, Muon + AdamW and WDDM-aware VRAM protection."}
              </p>
            </Editable>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-signal">
                <Cpu className="size-3" />
                Visual Node Canvas (@xyflow/react)
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                Next.js 16 · PyTorch 2.2+ · Rust/Tauri 2 · Muon + AdamW
              </span>
            </div>
          </Reveal>
        </GlassCard>
      </Container>

      {/* Main Studio Workstation Stage */}
      <Container className="mt-6 md:mt-8">
        <GlassCard className="p-5 sm:p-6 lg:p-7 md:bg-card/70">
          {/* Horizontal Capabilities Tab Bar - Minimal vertical space */}
          <div className="mb-6 border-b border-border/40 pb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron">
                LLM Maker studio interface
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                View {activeIdx + 1} of {modules.length}
              </span>
            </div>

            <div
              role="tablist"
              aria-label="CataAI Ultra studio capabilities"
              className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
            >
              {modules.map((m, i) => {
                const selected = i === activeIdx;
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveIdx(i)}
                    className={cn(
                      "group flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-left transition-all duration-200 cursor-pointer",
                      selected
                        ? "border-signal/70 bg-signal/15 shadow-sm text-foreground"
                        : "border-border/50 bg-muted/10 text-muted-foreground hover:border-border hover:bg-muted/20 hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 transition-colors",
                        selected ? "text-signal" : "text-muted-foreground group-hover:text-foreground",
                      )}
                    />
                    <span className="font-mono text-[11px] font-bold tracking-wider text-muted-foreground">
                      {m.tag}
                    </span>
                    <span className="text-[13px] font-medium tracking-tight whitespace-nowrap">
                      {m.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active View Content: 2-Column Balanced Stage */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            {/* Left Column: Active Module Details, Highlights & CTAs */}
            <div className="flex flex-col lg:col-span-5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-signal">
                  VIEW {activeModule.tag}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-signal/40 bg-signal/10 text-signal font-semibold">
                  {activeModule.badge}
                </span>
              </div>

              <h3 className="mt-2 text-lg font-medium tracking-tight text-foreground sm:text-xl">
                {activeModule.title}
              </h3>

              <p className="mt-2 text-[13px] font-light leading-relaxed text-muted-foreground">
                {activeModule.description}
              </p>

              {activeModule.highlights.length > 0 && (
                <ul className="mt-4 space-y-1.5 rounded-xl border border-border/40 bg-neutral-950/40 p-3">
                  {activeModule.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-[12px] text-foreground/85 font-mono"
                    >
                      <CheckCircle2 className="size-3.5 text-signal shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Hardware Scalability Strip */}
              <div className="mt-4 rounded-xl border border-border/40 bg-neutral-950/15 px-3.5 py-2.5">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-muted-foreground uppercase tracking-wider">
                    Verified hardware
                  </span>
                  <span className="text-signal font-semibold">
                    RTX 3060 Laptop · 6 GB
                  </span>
                </div>
                <div className="mt-1 font-mono text-[11px] text-muted-foreground">
                  Single GPU &middot; CPU fallback &middot; DataParallel &middot; DDP paths implemented
                </div>
              </div>

              {/* CTAs */}
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <ProjectLink
                  href={`/projects/${project.id}`}
                  src={project.image ?? undefined}
                  className="group inline-flex items-center gap-2 text-sm font-medium text-signal underline decoration-signal/40 underline-offset-4 transition-colors hover:text-foreground hover:decoration-signal"
                >
                  View full CataAI Ultra case study
                  <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </ProjectLink>
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Project site →
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    GitHub Repository →
                  </a>
                )}
              </div>
            </div>

            {/* Right Column: Studio Desktop Frame with Active Screenshot */}
            <div className="relative flex min-h-[19rem] sm:min-h-[23rem] lg:min-h-[27rem] lg:col-span-7 items-center justify-center overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeModule.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="flex flex-col justify-center items-center w-full px-2"
                >
                  <DesktopFrame
                    src={activeModule.shot}
                    alt={`CataAI Ultra - ${activeModule.title}`}
                  />
                  <div className="mt-2.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-signal shadow-[0_0_6px_var(--signal)]" />
                    <span>LLM Maker · {activeModule.title}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </GlassCard>

        {/* Previous / Next Controls */}
        <div className="mt-4 flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label="Previous studio module"
            onClick={() => go(activeIdx - 1)}
            className="grid size-8 place-items-center rounded-full border border-border/60 bg-card/90 text-muted-foreground transition-all duration-200 hover:border-signal/50 hover:text-signal active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {modules.map((m, i) => (
              <button
                key={m.id}
                type="button"
                aria-label={`Go to ${m.title}`}
                aria-current={i === activeIdx}
                onClick={() => setActiveIdx(i)}
                className="group grid h-6 w-7 place-items-center cursor-pointer"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all duration-300",
                    i === activeIdx
                      ? "w-6 bg-signal"
                      : "w-2 bg-foreground/25 group-hover:bg-foreground/50",
                  )}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label="Next studio module"
            onClick={() => go(activeIdx + 1)}
            className="grid size-8 place-items-center rounded-full border border-border/60 bg-card/90 text-muted-foreground transition-all duration-200 hover:border-signal/50 hover:text-signal active:scale-95 cursor-pointer"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </Container>
    </>
  );
}
