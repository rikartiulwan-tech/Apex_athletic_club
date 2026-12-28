import { Award } from "lucide-react";
import { COACHES } from "../data/clubData";

export default function CoachesSection() {
  return (
    <section id="coaches" className="py-20 sm:py-24 border-t border-borderline/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              Performance Leadership
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-ivory">
              Meet the Head Coaches
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-muted leading-relaxed">
            Credentialed specialists who scale every session to your exact starting point — whether
            it&apos;s your first week back or your next athletic peak.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
          {COACHES.map((coach) => (
            <article
              key={coach.id}
              className="luxury-card group rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-gold/35"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-obsidian">
                <img
                  src={coach.image}
                  alt={coach.imageAlt}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent" />

                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-obsidian/80 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-gold">
                    <Award className="w-3 h-3" />
                    {coach.credentials}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="text-xs uppercase tracking-[0.16em] text-muted">
                  {coach.experience}
                </div>
                <h3 className="mt-1 font-display text-2xl font-semibold text-ivory">
                  {coach.name}
                </h3>
                <div className="text-sm font-medium text-gold mt-0.5">{coach.role}</div>

                <p className="mt-3 text-sm leading-relaxed text-muted flex-1">{coach.bio}</p>

                <div className="mt-4 pt-4 border-t border-borderline text-xs text-ivory/80">
                  <span className="text-muted">Focus: </span>
                  {coach.specialty}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
