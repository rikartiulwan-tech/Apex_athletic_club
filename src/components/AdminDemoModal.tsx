import { X, ShieldCheck, BellRing, Send, CheckCircle2, CalendarCheck, TrendingDown } from "lucide-react";
import type { BookingRecord } from "../types";
import { getReminderLabel } from "../utils/calendar";

interface AdminDemoModalProps {
  open: boolean;
  onClose: () => void;
  bookings: BookingRecord[];
  onSendReminderNow: (booking: BookingRecord) => void;
  sendingPassId: string | null;
}

export default function AdminDemoModal({
  open,
  onClose,
  bookings,
  onSendReminderNow,
  sendingPassId,
}: AdminDemoModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Gym Admin Demo Dashboard"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl border border-borderline bg-charcoal shadow-luxury overflow-hidden animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-borderline bg-obsidian/80">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald/35 bg-emerald/15 text-emerald">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-ivory">
                  Gym Admin Demo
                </h2>
                <span className="rounded-full border border-gold/35 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-gold">
                  Live Club View
                </span>
              </div>
              <p className="text-xs text-muted">
                Real-time Austin trial visitors &amp; automated reminder dispatch
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin modal"
            className="rounded-full border border-borderline p-2 text-muted hover:text-ivory hover:border-gold/50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* KPI Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 px-6 py-4 border-b border-borderline bg-obsidian/45">
          <div className="rounded-2xl border border-borderline bg-charcoal px-4 py-3.5 flex items-center gap-3">
            <CalendarCheck className="w-5 h-5 text-gold shrink-0" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted">Trial Bookings</div>
              <div className="font-display text-xl font-semibold text-ivory">
                {bookings.length} Today
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald/25 bg-emerald/[0.06] px-4 py-3.5 flex items-center gap-3">
            <BellRing className="w-5 h-5 text-emerald shrink-0" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted">Auto-Reminders</div>
              <div className="text-sm font-bold text-emerald">100% Active</div>
            </div>
          </div>

          <div className="rounded-2xl border border-borderline bg-charcoal px-4 py-3.5 flex items-center gap-3">
            <TrendingDown className="w-5 h-5 text-gold shrink-0" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted">No-Show Reduction</div>
              <div className="text-sm font-semibold text-ivory">Email + .ics</div>
            </div>
          </div>
        </div>

        {/* Visitor List */}
        <div className="overflow-y-auto p-6 space-y-3 flex-1">
          {bookings.map((b) => {
            const isSending = sendingPassId === b.passId;
            return (
              <div
                key={b.passId}
                className="rounded-2xl border border-borderline bg-obsidian/70 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-gold/30 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-gold bg-gold/10 border border-gold/30 rounded-md px-2 py-0.5">
                      {b.passId}
                    </span>
                    <span className="font-semibold text-ivory text-sm sm:text-base">{b.name}</span>
                    {!b.isDemoSeed && (
                      <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                        New Session
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald/30 bg-emerald/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald">
                      <CheckCircle2 className="w-3 h-3" />
                      {b.reminderStatus === "Sent" ? "Reminder Sent" : "Reminder Active"} ·{" "}
                      {getReminderLabel(b.reminderPreference)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="text-ivory/90 font-medium">{b.programName}</span>
                    <span>· {b.date} at {b.time}</span>
                    <span>· {b.fitnessLevel}</span>
                    <span>· {b.email}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSending}
                  onClick={() => onSendReminderNow(b)}
                  className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-emerald/40 bg-emerald/10 px-4 py-2.5 text-xs font-semibold text-emerald hover:bg-emerald hover:text-obsidian disabled:opacity-60 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSending ? "Sending…" : "Send Reminder Now"}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-borderline bg-obsidian/70 flex items-center justify-between text-[11px] text-muted">
          <span>Pre-loaded with 3 Austin trial visitors + any bookings created this session.</span>
          <button
            type="button"
            onClick={onClose}
            className="text-gold font-semibold hover:underline"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
