import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Calendar,
  Clock,
  ArrowLeft,
  ArrowRight,
  BellRing,
  Download,
  ExternalLink,
  Eye,
  Send,
  Sparkles,
  User,
  RotateCcw,
} from "lucide-react";
import { PROGRAMS, TIME_SLOTS } from "../data/clubData";
import type { BookingRecord, FitnessLevel, ReminderPreference } from "../types";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
  formatReadableDate,
  generatePassId,
  getReminderLabel,
  getUpcomingDates,
} from "../utils/calendar";

interface TrialBookingFlowProps {
  selectedProgramId: string;
  onChangeProgramId: (id: string) => void;
  preferredSlot: string | null;
  onClearPreferredSlot: () => void;
  bookedSlotKeys: Set<string>;
  onCompleteBooking: (record: BookingRecord) => void;
  onPreviewEmail: (record: BookingRecord) => void;
  onSendTestReminder: (record: BookingRecord) => void;
  sendingTest: boolean;
  onNotify: (message: string, tone?: "success" | "info") => void;
}

const REMINDER_OPTIONS: Array<{ value: ReminderPreference; label: string; desc: string }> = [
  { value: "30m", label: "30 mins before", desc: "Quick departure nudge" },
  { value: "1h", label: "1 hour before", desc: "Recommended default" },
  { value: "both", label: "Both (1 hr + 30 min)", desc: "Zero missed workouts" },
];

const FITNESS_LEVELS: FitnessLevel[] = ["Beginner", "Intermediate", "Athlete"];

const STEPS = [
  { id: 1, label: "Program" },
  { id: 2, label: "Date & Time" },
  { id: 3, label: "Details" },
  { id: 4, label: "Confirmed" },
];

export default function TrialBookingFlow({
  selectedProgramId,
  onChangeProgramId,
  preferredSlot,
  onClearPreferredSlot,
  bookedSlotKeys,
  onCompleteBooking,
  onPreviewEmail,
  onSendTestReminder,
  sendingTest,
  onNotify,
}: TrialBookingFlowProps) {
  const upcomingDates = useMemo(() => getUpcomingDates(7), []);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedDate, setSelectedDate] = useState<string>(upcomingDates[0].iso);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>("Intermediate");
  const [reminderPreference, setReminderPreference] = useState<ReminderPreference>("1h");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const activeProgram =
    PROGRAMS.find((p) => p.id === selectedProgramId) ?? PROGRAMS[0];

  // Jump gracefully when a user selects a hero slot or clicks a program card
  useEffect(() => {
    if (preferredSlot) {
      const todayIso = upcomingDates[0].iso;
      setSelectedDate(todayIso);
      setSelectedTime(preferredSlot);
      setStep(2);
      setConfirmedBooking(null);
      onClearPreferredSlot();
    }
  }, [preferredSlot, onClearPreferredSlot, upcomingDates]);

  const isSlotBooked = (dateIso: string, time: string) =>
    bookedSlotKeys.has(`${dateIso}|${time}`);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setFormError("Please enter a valid email address for your trial pass.");
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 7) {
      setFormError("Please enter a valid phone number.");
      return;
    }

    const chosenTime =
      selectedTime && !isSlotBooked(selectedDate, selectedTime)
        ? selectedTime
        : TIME_SLOTS.find((s) => !isSlotBooked(selectedDate, s)) ?? TIME_SLOTS[0];

    const passId = generatePassId();
    setSubmitting(true);

    let apiMessage = "Demo Mode: Reminder Scheduled & Preview Ready";
    let demoMode = true;

    try {
      const response = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "booking",
          passId,
          programName: activeProgram.name,
          coachName: activeProgram.coachName,
          duration: activeProgram.duration,
          date: selectedDate,
          time: chosenTime,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          fitnessLevel,
          reminderPreference,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        demoMode?: boolean;
      };
      if (data.message) apiMessage = data.message;
      demoMode = Boolean(data.demoMode);
    } catch {
      apiMessage = "Demo Mode: Reminder Scheduled & Preview Ready";
      demoMode = true;
    } finally {
      setSubmitting(false);
    }

    const newRecord: BookingRecord = {
      passId,
      programId: activeProgram.id,
      programName: activeProgram.name,
      coachName: activeProgram.coachName,
      durationMinutes: activeProgram.durationMinutes,
      date: selectedDate,
      time: chosenTime,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      fitnessLevel,
      reminderPreference,
      reminderStatus: demoMode ? "Demo Scheduled" : "Scheduled",
      createdAt: "Just now",
      lastApiMessage: apiMessage,
    };

    setConfirmedBooking(newRecord);
    onCompleteBooking(newRecord);
    setStep(4);
    onNotify(
      demoMode
        ? `${passId} reserved · ${apiMessage}`
        : `${passId} confirmed · Email & reminder active`,
      "success"
    );
  };

  const resetForAnotherBooking = () => {
    setConfirmedBooking(null);
    setSelectedTime("");
    setFormError("");
    setStep(1);
  };

  return (
    <section id="book-trial" className="py-20 sm:py-24 border-t border-borderline/70 scroll-mt-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald mb-4">
            <Sparkles className="w-3 h-3" />
            Instant Real-Time Scheduler
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-ivory">
            Reserve Your Free Trial Pass
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted">
            No slow callback forms. Lock in your exact Austin coach, time slot, calendar invite, and
            automated workout reminder in under a minute.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between gap-2 max-w-2xl mx-auto mb-8">
          {STEPS.map((s, idx) => {
            const isCompleted = step > s.id;
            const isActive = step === s.id;
            return (
              <div key={s.id} className="flex items-center flex-1 last:flex-none">
                <button
                  type="button"
                  disabled={s.id === 4 || (step === 4 && s.id < 4)}
                  onClick={() => {
                    if (s.id < step && step !== 4) setStep(s.id as 1 | 2 | 3);
                  }}
                  className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 group disabled:cursor-default"
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                      isCompleted
                        ? "bg-emerald text-obsidian"
                        : isActive
                          ? "bg-gold-gradient text-obsidian shadow-gold"
                          : "border border-borderline bg-charcoal text-muted"
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                  </span>
                  <span
                    className={`text-[11px] sm:text-xs font-medium whitespace-nowrap ${
                      isActive ? "text-gold" : isCompleted ? "text-emerald" : "text-muted"
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`mx-2 sm:mx-3 h-px flex-1 transition-colors ${
                      step > s.id ? "bg-emerald/60" : "bg-borderline"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Main Scheduler Card */}
        <div className="luxury-card rounded-3xl p-6 sm:p-8 lg:p-10">
          {/* STEP 1: Select Program */}
          {step === 1 && (
            <div className="animate-fade-in-up">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-semibold text-ivory">
                  1. Select Your Trial Program
                </h3>
                <p className="mt-1 text-sm text-muted">
                  Choose the experience that best matches your current goal. All levels are welcome.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {PROGRAMS.map((program) => {
                  const selected = program.id === activeProgram.id;
                  return (
                    <button
                      key={program.id}
                      type="button"
                      onClick={() => onChangeProgramId(program.id)}
                      className={`text-left rounded-2xl border p-4 transition-all ${
                        selected
                          ? "border-gold bg-gold/10 shadow-gold"
                          : "border-borderline bg-obsidian/60 hover:border-ivory/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-widest ${
                            selected ? "text-gold" : "text-muted"
                          }`}
                        >
                          {program.goalTag}
                        </span>
                        <span className="text-[11px] text-muted">{program.duration}</span>
                      </div>
                      <div className="mt-2 font-display text-lg font-semibold text-ivory leading-snug">
                        {program.name}
                      </div>
                      <div className="mt-1.5 text-xs text-muted">{program.coachName}</div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-borderline">
                <div className="text-sm text-muted">
                  Selected: <span className="text-ivory font-semibold">{activeProgram.name}</span>{" "}
                  <span className="text-gold">({activeProgram.duration})</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient px-7 py-3.5 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 transition-all"
                >
                  <span>Choose Date &amp; Time</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Pick Date & Real-Time Time Slots */}
          {step === 2 && (
            <div className="animate-fade-in-up">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-ivory">
                    2. Pick Date &amp; Live Time Slot
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    Program: <span className="text-gold font-medium">{activeProgram.name}</span> ·{" "}
                    {activeProgram.coachName}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald">
                  <span className="h-2 w-2 rounded-full bg-emerald animate-pulse" />
                  Live Availability
                </span>
              </div>

              {/* Date Strip */}
              <div className="mb-7">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                  <Calendar className="w-3.5 h-3.5 text-gold" />
                  Select Date
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {upcomingDates.map((d) => {
                    const active = selectedDate === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => {
                          setSelectedDate(d.iso);
                          if (selectedTime && isSlotBooked(d.iso, selectedTime)) {
                            setSelectedTime("");
                          }
                        }}
                        className={`rounded-2xl border py-3 px-2 text-center transition-all ${
                          active
                            ? "border-gold bg-gold text-obsidian shadow-gold"
                            : "border-borderline bg-obsidian/70 text-ivory hover:border-gold/45"
                        }`}
                      >
                        <div
                          className={`text-[10px] font-semibold uppercase tracking-wider ${
                            active ? "text-obsidian/80" : "text-muted"
                          }`}
                        >
                          {d.dayShort}
                        </div>
                        <div className="mt-0.5 font-display text-xl font-bold">{d.dateNum}</div>
                        <div
                          className={`text-[10px] ${
                            active ? "text-obsidian/80" : "text-muted"
                          }`}
                        >
                          {d.monthShort}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                  <Clock className="w-3.5 h-3.5 text-gold" />
                  Available Times (CST — Downtown Austin)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const booked = isSlotBooked(selectedDate, slot);
                    const active = selectedTime === slot && !booked;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={booked}
                        onClick={() => setSelectedTime(slot)}
                        className={`relative rounded-xl border py-3.5 px-3 text-center transition-all ${
                          booked
                            ? "border-borderline/60 bg-obsidian/35 text-muted/60 cursor-not-allowed line-through"
                            : active
                              ? "border-gold bg-gold/15 text-gold shadow-gold font-semibold"
                              : "border-borderline bg-obsidian/75 text-ivory hover:border-gold/50"
                        }`}
                      >
                        <div className="text-sm font-medium">{slot}</div>
                        <div
                          className={`mt-1 text-[10px] font-bold uppercase tracking-widest ${
                            booked
                              ? "text-rose-400/90 no-underline inline-block"
                              : active
                                ? "text-gold"
                                : "text-emerald"
                          }`}
                        >
                          {booked ? "BOOKED" : active ? "SELECTED" : "OPEN"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-borderline">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-borderline px-5 py-3 text-xs font-semibold text-ivory/85 hover:border-ivory/40 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedTime || isSlotBooked(selectedDate, selectedTime)}
                  onClick={() => setStep(3)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient px-7 py-3.5 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <span>Continue to Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Member Details & Automated Reminder Selector */}
          {step === 3 && (
            <form onSubmit={handleConfirmBooking} className="animate-fade-in-up">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-semibold text-ivory">
                  3. Member Details &amp; Reminder Setup
                </h3>
                <p className="mt-1 text-sm text-muted">
                  Holding <span className="text-gold font-medium">{activeProgram.name}</span> on{" "}
                  <span className="text-ivory">{formatReadableDate(selectedDate)}</span> at{" "}
                  <span className="text-ivory font-semibold">{selectedTime}</span>.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="trial-name" className="block text-xs font-medium text-ivory/85 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="trial-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      required
                      className="w-full rounded-xl border border-borderline bg-obsidian pl-10 pr-4 py-3 text-sm text-ivory placeholder:text-muted/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="trial-email" className="block text-xs font-medium text-ivory/85 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="trial-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    required
                    className="w-full rounded-xl border border-borderline bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="trial-phone" className="block text-xs font-medium text-ivory/85 mb-1.5">
                    Mobile Phone
                  </label>
                  <input
                    id="trial-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(512) 555-0199"
                    required
                    className="w-full rounded-xl border border-borderline bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold transition-colors"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-ivory/85 mb-1.5">
                    Fitness Level
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {FITNESS_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setFitnessLevel(lvl)}
                        className={`rounded-xl border py-3 px-2 text-xs font-semibold transition-all ${
                          fitnessLevel === lvl
                            ? "border-gold bg-gold/15 text-gold"
                            : "border-borderline bg-obsidian text-muted hover:text-ivory"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Automated Workout Reminder Selector */}
              <div className="mt-6 rounded-2xl border border-emerald/25 bg-emerald/[0.04] p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald mb-3">
                  <BellRing className="w-4 h-4" />
                  Automated Workout Reminder
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {REMINDER_OPTIONS.map((opt) => {
                    const active = reminderPreference === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setReminderPreference(opt.value)}
                        className={`text-left rounded-xl border p-3.5 transition-all ${
                          active
                            ? "border-emerald bg-emerald/15 text-ivory"
                            : "border-borderline bg-obsidian/70 text-muted hover:border-emerald/45"
                        }`}
                      >
                        <div className="text-xs font-semibold text-ivory">{opt.label}</div>
                        <div className="mt-0.5 text-[11px] text-muted">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                  {formError}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-borderline">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-borderline px-5 py-3 text-xs font-semibold text-ivory/85 hover:border-ivory/40 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 disabled:opacity-60 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{submitting ? "Confirming Pass…" : "Confirm Instant Free Trial"}</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: Instant Confirmation Card */}
          {step === 4 && confirmedBooking && (
            <div className="animate-fade-in-up">
              <div className="text-center mb-7">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-emerald/40 bg-emerald/15 text-emerald">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-3 py-1 text-[11px] font-semibold text-emerald mb-2">
                  {confirmedBooking.lastApiMessage || "Demo Mode: Reminder Scheduled & Preview Ready"}
                </div>
                <h3 className="font-display text-3xl sm:text-4xl font-semibold text-ivory">
                  You&apos;re Booked, {confirmedBooking.name.split(" ")[0]}
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Show your Pass ID at 408 Congress Ave 10 minutes prior to your session.
                </p>
              </div>

              {/* Pass Summary Box */}
              <div className="rounded-2xl border border-gold/35 bg-obsidian p-6 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-borderline">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-muted">
                      Member Pass ID
                    </div>
                    <div className="mt-1 font-mono text-3xl font-bold tracking-wider text-gold">
                      {confirmedBooking.passId}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald/35 bg-emerald/15 px-3.5 py-1.5 text-xs font-semibold text-emerald">
                    <BellRing className="w-3.5 h-3.5" />
                    Reminder: {getReminderLabel(confirmedBooking.reminderPreference)}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted">Program</div>
                    <div className="mt-1 font-semibold text-ivory">
                      {confirmedBooking.programName}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted">Coach</div>
                    <div className="mt-1 text-ivory">{confirmedBooking.coachName}</div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted">Date</div>
                    <div className="mt-1 text-ivory">{confirmedBooking.date}</div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted">Time</div>
                    <div className="mt-1 font-semibold text-gold">{confirmedBooking.time}</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons (clean spacing on mobile & desktop, right margin safe from floating AI button) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <a
                  href={buildGoogleCalendarUrl(confirmedBooking)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-gradient px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Add to Google Calendar</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    downloadIcsFile(confirmedBooking);
                    onNotify(`Downloaded ${confirmedBooking.passId}.ics with VALARM reminder`, "success");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold/45 bg-gold/10 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-gold hover:bg-gold hover:text-obsidian transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .ics Calendar Invite</span>
                </button>

                <button
                  type="button"
                  disabled={sendingTest}
                  onClick={() => onSendTestReminder(confirmedBooking)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald/40 bg-emerald/10 px-5 py-3.5 text-xs font-semibold text-emerald hover:bg-emerald hover:text-obsidian disabled:opacity-60 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>{sendingTest ? "Sending Reminder…" : "Send Sample Reminder Now"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onPreviewEmail(confirmedBooking)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-borderline bg-charcoal-elevated px-5 py-3.5 text-xs font-semibold text-ivory hover:border-gold/50 hover:text-gold transition-all"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview Reminder Email</span>
                </button>
              </div>

              <div className="pt-4 border-t border-borderline flex justify-center">
                <button
                  type="button"
                  onClick={resetForAnotherBooking}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-gold transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Book Another Trial Slot</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
