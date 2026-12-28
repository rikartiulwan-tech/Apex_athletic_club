import { Star, MapPin, Phone, Clock, ShieldCheck, ArrowUpRight, Mail } from "lucide-react";
import { CLUB_INFO, TESTIMONIALS } from "../data/clubData";
import { ApexLogoMark } from "./Navbar";

interface TestimonialsAndFooterProps {
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
}

export default function TestimonialsAndFooter({
  onOpenBooking,
  onOpenAdmin,
}: TestimonialsAndFooterProps) {
  return (
    <>
      {/* Member Testimonials */}
      <section className="py-20 sm:py-24 border-t border-borderline/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                Verified Austin Members
              </div>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-ivory">
                Results That Speak Quietly
              </h2>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-full border border-borderline bg-charcoal px-4 py-2 text-sm">
              <span className="flex items-center gap-0.5 text-gold">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                ))}
              </span>
              <span className="font-semibold text-ivory">{CLUB_INFO.rating} Average</span>
              <span className="text-muted">· {CLUB_INFO.reviewCount} Reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.id}
                className="luxury-card rounded-2xl p-7 flex flex-col justify-between hover:border-gold/30 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-0.5 text-gold" aria-label={`${t.rating} stars`}>
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-gold text-gold" />
                      ))}
                    </div>
                    <span className="rounded-full border border-emerald/25 bg-emerald/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald uppercase tracking-wider">
                      {t.program}
                    </span>
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-ivory/90">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <footer className="mt-6 pt-4 border-t border-borderline flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-ivory">{t.name}</div>
                    <div className="text-xs text-muted">{t.neighborhood}</div>
                  </div>
                  <span className="text-[11px] text-muted">{t.memberSince}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Club Info & Footer (generous pb-24 so floating AI button NEVER overlaps links or buttons) */}
      <footer className="border-t border-borderline bg-charcoal/50 pt-16 pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-borderline">
            {/* Brand */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <ApexLogoMark className="w-9 h-9" />
                <div>
                  <div className="font-display text-xl font-semibold text-ivory">
                    Apex <span className="text-gold">Athletic</span> Club
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-muted">
                    Downtown Austin, Texas
                  </div>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted max-w-sm">
                Private-club strength training, metabolic turf conditioning, and cold-plunge
                contrast recovery — engineered for effortless consistency.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold-gradient px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 transition-all"
                >
                  <span>Book Free Trial</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-obsidian px-4 py-2.5 text-xs font-medium text-ivory/85 hover:border-gold/50 hover:text-gold transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald" />
                  <span>Gym Admin Demo</span>
                </button>
              </div>
            </div>

            {/* Club Hours */}
            <div className="lg:col-span-3">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-4">
                <Clock className="w-3.5 h-3.5" />
                Club Hours
              </h3>
              <ul className="space-y-2.5 text-sm">
                {CLUB_INFO.hours.map((row) => (
                  <li key={row.days} className="flex items-center justify-between gap-2">
                    <span className="text-muted">{row.days}</span>
                    <span className="text-ivory font-medium">{row.time}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Location */}
            <div className="lg:col-span-3">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-4">
                <MapPin className="w-3.5 h-3.5" />
                Location &amp; Contact
              </h3>
              <div className="space-y-2.5 text-sm text-ivory/90">
                <p>
                  {CLUB_INFO.address}
                  <br />
                  {CLUB_INFO.addressLine2}
                </p>
                <p className="text-xs text-muted">Validated 2-hour garage parking off 4th St.</p>
                <a
                  href={CLUB_INFO.phoneHref}
                  className="inline-flex items-center gap-2 text-ivory hover:text-gold transition-colors pt-1"
                >
                  <Phone className="w-3.5 h-3.5 text-gold" />
                  <span>{CLUB_INFO.phone}</span>
                </a>
                <div>
                  <a
                    href={`mailto:${CLUB_INFO.email}`}
                    className="inline-flex items-center gap-2 text-muted hover:text-ivory transition-colors text-xs"
                  >
                    <Mail className="w-3.5 h-3.5 text-gold" />
                    <span>{CLUB_INFO.email}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-4">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-muted">
                <li>
                  <a href="#programs" className="hover:text-ivory transition-colors">
                    Programs
                  </a>
                </li>
                <li>
                  <a href="#coaches" className="hover:text-ivory transition-colors">
                    Head Coaches
                  </a>
                </li>
                <li>
                  <a href="#memberships" className="hover:text-ivory transition-colors">
                    Memberships
                  </a>
                </li>
                <li>
                  <a href="#book-trial" className="hover:text-ivory transition-colors">
                    Instant Free Trial
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-muted sm:pr-24">
            <p>© {new Date().getFullYear()} Apex Athletic Club Austin. All rights reserved.</p>
            <p className="text-ivory/50">
              Instant trial booking &amp; automated workout reminders powered by Vercel &amp; Resend.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
