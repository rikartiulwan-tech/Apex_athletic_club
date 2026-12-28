import { Clock, Flame, ArrowRight } from "lucide-react";
import { PROGRAMS } from "../data/clubData";
import type { IntensityTag, Program } from "../types";

interface ProgramsGridProps {
  onSelectProgram: (program: Program) => void;
}

function getIntensityBadgeClass(intensity: IntensityTag): string {
  switch (intensity) {
    case "Peak Output":
      return "border-gold/40 bg-gold/15 text-gold";
    case "Restorative":
      return "border-emerald/35 bg-emerald/15 text-emerald";
    case "Tailored 1:1":
      return "border-ivory/25 bg-ivory/10 text-ivory";
    default:
      return "border-borderline bg-obsidian/80 text-ivory/90";
  }
}

export default function ProgramsGrid({ onSelectProgram }: ProgramsGridProps) {
  return (
    <section id="programs" className="py-20 sm:py-24 border-t border-borderline/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              Curated Training Architecture
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-ivory">
              Six Signature Programs
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-muted leading-relaxed">
            Every complimentary trial pairs you with an Austin head coach. Select any experience
            below to jump straight to live slot booking with that program pre-selected.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROGRAMS.map((program) => (
            <article
              key={program.id}
              className="luxury-card group rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-gold/40"
            >
              {/* Program Image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                <img
                  src={program.image}
                  alt={program.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/20 to-transparent" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border backdrop-blur-md px-3 py-1 text-[11px] font-semibold ${getIntensityBadgeClass(
                      program.intensity
                    )}`}
                  >
                    <Flame className="w-3 h-3" />
                    {program.intensity}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-obsidian/75 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-ivory">
                    <Clock className="w-3 h-3 text-gold" />
                    {program.duration}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex flex-col flex-1">
                <div className="text-[11px] uppercase tracking-[0.16em] text-gold/90 font-medium">
                  {program.goalTag}
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-ivory group-hover:text-gold transition-colors">
                  {program.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted flex-1">
                  {program.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {program.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-md border border-borderline bg-obsidian/60 px-2 py-1 text-[11px] text-ivory/80"
                    >
                      {h}
                    </span>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-borderline flex items-center justify-between gap-3">
                  <span className="text-xs text-muted">{program.coachName}</span>
                  <button
                    type="button"
                    onClick={() => onSelectProgram(program)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-obsidian transition-all"
                  >
                    <span>Book This Trial</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
