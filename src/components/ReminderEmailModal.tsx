import { X, MailCheck, Calendar, MapPin, Clock, BellRing } from "lucide-react";
import type { BookingRecord } from "../types";
import { CLUB_INFO } from "../data/clubData";
import { formatReadableDate, getReminderLabel } from "../utils/calendar";

interface ReminderEmailModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
  onSendTestReminder: (booking: BookingRecord) => void;
  sendingTest: boolean;
}

export default function ReminderEmailModal({
  booking,
  onClose,
  onSendTestReminder,
  sendingTest,
}: ReminderEmailModalProps) {
  if (!booking) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Preview automated reminder email"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-borderline bg-charcoal shadow-luxury animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Browser-Style Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-borderline bg-obsidian/70 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <MailCheck className="w-4 h-4 text-emerald" />
            <span className="text-sm font-semibold text-ivory">Preview Reminder Email</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close email preview"
            className="rounded-full border border-borderline p-1.5 text-muted hover:text-ivory hover:border-gold/50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Email Envelope Metadata */}
        <div className="px-6 py-4 border-b border-borderline bg-obsidian/40 space-y-1.5 text-xs">
          <div className="flex gap-2">
            <span className="text-muted w-16 shrink-0">From:</span>
            <span className="text-ivory">Apex Athletic Club &lt;onboarding@resend.dev&gt;</span>
          </div>
          <div className="flex gap-2">
            <span className="text-muted w-16 shrink-0">To:</span>
            <span className="text-ivory">{booking.email}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-muted w-16 shrink-0">Subject:</span>
            <span className="text-gold font-medium">
              Reminder: {booking.programName} at {booking.time} ({booking.passId})
            </span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-muted w-16 shrink-0">Trigger:</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald/30 bg-emerald/10 px-2 py-0.5 text-[11px] font-medium text-emerald">
              <BellRing className="w-3 h-3" />
              {getReminderLabel(booking.reminderPreference)}
            </span>
          </div>
        </div>

        {/* Rendered Email Body */}
        <div className="p-6 bg-obsidian">
          <div className="rounded-2xl border border-borderline bg-charcoal p-6 sm:p-7">
            <div className="text-[11px] uppercase tracking-[0.22em] text-gold font-semibold">
              Apex Athletic Club · Austin, TX
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-emerald">
              Upcoming Workout Reminder
            </div>
            <h3 className="mt-4 font-display text-2xl sm:text-3xl font-semibold text-ivory">
              See you soon, {booking.name.split(" ")[0]}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Your complimentary <strong className="text-ivory">{booking.programName}</strong> trial
              is coming up. We&apos;ve reserved your locker suite, chilled towel service, and{" "}
              <strong className="text-ivory">{booking.coachName}</strong> is ready to tailor your
              session.
            </p>

            <div className="mt-5 rounded-xl border border-borderline bg-obsidian/90 p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Pass ID</span>
                <span className="font-mono font-bold text-gold tracking-wider">
                  {booking.passId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-borderline/70">
                <span className="inline-flex items-center gap-1.5 text-muted">
                  <Calendar className="w-3.5 h-3.5 text-gold" />
                  Date
                </span>
                <span className="text-ivory text-right">{formatReadableDate(booking.date)}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-borderline/70">
                <span className="inline-flex items-center gap-1.5 text-muted">
                  <Clock className="w-3.5 h-3.5 text-gold" />
                  Time
                </span>
                <span className="text-ivory font-medium">{booking.time}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-borderline/70">
                <span className="inline-flex items-center gap-1.5 text-muted">
                  <MapPin className="w-3.5 h-3.5 text-gold" />
                  Club
                </span>
                <span className="text-ivory text-right text-xs">{CLUB_INFO.address}, Austin</span>
              </div>
            </div>

            <p className="mt-5 text-xs text-muted leading-relaxed">
              Prep checklist: clean training shoes, athletic wear, and arrive 10 minutes early to
              check in at the front desk. Questions? Call{" "}
              <span className="text-ivory font-medium">{CLUB_INFO.phone}</span>.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-borderline flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 bg-charcoal">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-borderline px-5 py-2.5 text-xs font-semibold text-ivory/85 hover:border-ivory/40 transition-colors"
          >
            Close Preview
          </button>
          <button
            type="button"
            disabled={sendingTest}
            onClick={() => onSendTestReminder(booking)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 disabled:opacity-60 transition-all"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>{sendingTest ? "Sending…" : "Send This Reminder Now"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
