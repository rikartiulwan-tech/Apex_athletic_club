import { useState, useEffect } from "react";
import { Menu, X, Phone, ShieldCheck, ArrowUpRight } from "lucide-react";
import { CLUB_INFO } from "../data/clubData";

interface NavbarProps {
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
  bookingCount: number;
}

const NAV_LINKS = [
  { label: "Programs", href: "#programs" },
  { label: "Coaches", href: "#coaches" },
  { label: "Memberships", href: "#memberships" },
  { label: "Free Trial", href: "#book-trial" },
];

export function ApexLogoMark({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#14181F" stroke="#E5B84B" strokeOpacity="0.45" />
      <path d="M20 8L31.5 31H26.4L20 17.8L13.6 31H8.5L20 8Z" fill="#E5B84B" />
      <path d="M15.8 25H24.2L25.8 28.4H14.2L15.8 25Z" fill="#F5F3EE" />
    </svg>
  );
}

export default function Navbar({ onOpenBooking, onOpenAdmin, bookingCount }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? "bg-obsidian/95 backdrop-blur-xl border-b border-borderline shadow-luxury"
          : "bg-obsidian/70 backdrop-blur-md border-b border-borderline/50"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[74px] items-center justify-between gap-4">
          {/* Brand Logo */}
          <a href="#top" className="flex items-center gap-3 group shrink-0">
            <ApexLogoMark className="w-9 h-9 transition-transform duration-300 group-hover:scale-105" />
            <div className="leading-tight">
              <div className="font-display text-lg font-semibold tracking-wide text-ivory">
                Apex <span className="text-gold">Athletic</span>
              </div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted">
                Downtown Austin
              </div>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-ivory/80 hover:text-gold transition-colors duration-200"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-charcoal/90 px-3.5 py-2 text-xs font-medium text-ivory/85 hover:border-gold/50 hover:text-gold transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald" />
              <span>Gym Admin Demo</span>
              <span className="ml-0.5 rounded-full bg-emerald/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald">
                {bookingCount}
              </span>
            </button>

            <a
              href={CLUB_INFO.phoneHref}
              className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-muted hover:text-ivory transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-gold" />
              <span>{CLUB_INFO.phone}</span>
            </a>

            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center gap-1.5 rounded-full bg-gold-gradient px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 active:scale-[0.98] transition-all"
            >
              <span>Book Free Trial</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={onOpenBooking}
              className="rounded-full bg-gold-gradient px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-obsidian"
            >
              Free Trial
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-borderline bg-charcoal text-ivory hover:border-gold/50"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-borderline bg-obsidian/95 backdrop-blur-xl px-4 pb-6 pt-4 animate-fade-in-up">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-3 text-base font-medium text-ivory/90 hover:bg-charcoal hover:text-gold transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-borderline flex flex-col gap-3">
            <a
              href={CLUB_INFO.phoneHref}
              className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-muted hover:text-ivory"
            >
              <Phone className="w-4 h-4 text-gold" />
              <span>{CLUB_INFO.phone} · {CLUB_INFO.city}</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="flex items-center justify-between rounded-xl border border-borderline bg-charcoal px-4 py-3 text-sm font-medium text-ivory"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald" />
                Gym Admin Demo
              </span>
              <span className="rounded-full bg-emerald/15 px-2 py-0.5 text-xs font-semibold text-emerald">
                {bookingCount} Today
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking();
              }}
              className="w-full rounded-full bg-gold-gradient py-3.5 text-sm font-semibold uppercase tracking-wider text-obsidian shadow-gold"
            >
              Book Free Trial Pass
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
