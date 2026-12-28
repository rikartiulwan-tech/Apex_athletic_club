import { Star, ArrowRight, Sparkles, Clock, MapPin, CalendarCheck } from "lucide-react";
import { CLUB_INFO } from "../data/clubData";

interface HeroProps {
  nextAvailableSlot: string;
  onBookTrial: () => void;
  onOpenCoach: () => void;
  onQuickReserveSlot: (slot: string) => void;
}

export default function Hero({
  nextAvailableSlot,
  onBookTrial,
  onOpenCoach,
  onQuickReserveSlot,
}: HeroProps) {
  return (
    <section id="top" className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28">
      {/* Subtle architectural grid aura */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #232933 1px, transparent 1px), linear-gradient(to bottom, #232933 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, black 40%, transparent 100%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 animate-fade-in-up">
            {/* Google Reviews + Location Pill */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-borderline bg-charcoal/90 px-3.5 py-1.5 text-xs">
                <span className="flex items-center gap-0.5 text-gold" aria-label="4.9 out of 5 stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-gold text-gold" />
                  ))}
                </span>
                <span className="font-semibold text-ivory">{CLUB_INFO.rating}</span>
                <span className="text-muted">({CLUB_INFO.reviewCount} Google Reviews)</span>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald/25 bg-emerald/10 px-3 py-1.5 text-xs font-medium text-emerald">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald animate-pulse" />
                Open Today · {CLUB_INFO.city}
              </div>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[1.06] tracking-tight text-ivory">
              Train Without Limits.{" "}
              <span className="gold-text-gradient italic block sm:inline">
                Instant Trial Booking.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-muted">
              Austin&apos;s private-club sanctuary for serious strength, metabolic conditioning, and
              contrast recovery. Reserve your complimentary trial pass in 60 seconds — zero
              callback forms, instant calendar invite, automated workout reminders.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={onBookTrial}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient px-7 py-4 text-sm font-semibold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <span>Book Free Trial Pass</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenCoach}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-borderline bg-charcoal px-7 py-4 text-sm font-semibold text-ivory hover:border-gold/55 hover:text-gold transition-all"
              >
                <Sparkles className="w-4 h-4 text-gold" />
                <span>Ask AI Fitness Coach</span>
              </button>
            </div>

            {/* Trust Stats Row */}
            <div className="mt-10 pt-8 border-t border-borderline grid grid-cols-3 gap-4 sm:gap-8 max-w-xl">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-semibold text-ivory">6</div>
                <div className="mt-1 text-xs text-muted">Signature Programs</div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-semibold text-gold">39°F</div>
                <div className="mt-1 text-xs text-muted">Stone Cold Plunges</div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-semibold text-emerald">100%</div>
                <div className="mt-1 text-xs text-muted">Instant Confirmation</div>
              </div>
            </div>
          </div>

          {/* Right Featured Photography & Next Available Slot Card */}
          <div className="lg:col-span-5 animate-fade-in-up">
            <div className="luxury-card rounded-3xl overflow-hidden group">
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-charcoal">
                <img
                  src="/images/hero-club.jpg"
                  alt="Apex Athletic Club luxury dark gym overlooking Downtown Austin skyline at dusk"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent" />

                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-obsidian/75 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-ivory">
                  <MapPin className="w-3 h-3 text-gold" />
                  <span>408 Congress Ave · Austin</span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-gold font-semibold">
                      Complimentary Guest Pass
                    </div>
                    <div className="font-display text-xl text-ivory mt-0.5">
                      Full Club + Recovery Access
                    </div>
                  </div>
                </div>
              </div>

              {/* Next Available Slot Box */}
              <div className="p-5 sm:p-6 bg-charcoal">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald animate-pulse" />
                      Next Available Trial Slot Today
                    </div>
                    <div className="mt-2 flex items-baseline gap-2.5">
                      <span className="font-display text-3xl font-semibold text-ivory">
                        {nextAvailableSlot}
                      </span>
                      <span className="text-xs text-muted">· Coach Welcome Included</span>
                    </div>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10 text-gold">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                  <span className="rounded-md border border-borderline bg-obsidian/60 px-2.5 py-1">
                    Eucalyptus locker suite
                  </span>
                  <span className="rounded-md border border-borderline bg-obsidian/60 px-2.5 py-1">
                    Validated parking
                  </span>
                  <span className="rounded-md border border-emerald/25 bg-emerald/10 px-2.5 py-1 text-emerald">
                    .ics Reminder
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onQuickReserveSlot(nextAvailableSlot)}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-gold/40 bg-gold/10 py-3 text-xs font-semibold uppercase tracking-wider text-gold hover:bg-gold hover:text-obsidian transition-all"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Hold {nextAvailableSlot} Slot Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
