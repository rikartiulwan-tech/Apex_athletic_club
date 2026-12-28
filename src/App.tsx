import { useMemo, useState, useCallback } from "react";
import { CheckCircle2, Info } from "lucide-react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProgramsGrid from "./components/ProgramsGrid";
import MembershipPlans from "./components/MembershipPlans";
import TrialBookingFlow from "./components/TrialBookingFlow";
import CoachesSection from "./components/CoachesSection";
import TestimonialsAndFooter from "./components/TestimonialsAndFooter";
import AdminDemoModal from "./components/AdminDemoModal";
import ReminderEmailModal from "./components/ReminderEmailModal";
import AIConciergeWidget from "./components/AIConciergeWidget";
import {
  PROGRAMS,
  TIME_SLOTS,
  createInitialSeedBookings,
  getTodayIso,
} from "./data/clubData";
import type { BookingRecord, MembershipPlan, Program } from "./types";

interface ToastState {
  id: number;
  message: string;
  tone: "success" | "info";
}

export default function App() {
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    createInitialSeedBookings()
  );
  const [selectedProgramId, setSelectedProgramId] = useState<string>(PROGRAMS[0].id);
  const [preferredSlot, setPreferredSlot] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [emailPreviewBooking, setEmailPreviewBooking] = useState<BookingRecord | null>(null);
  const [sendingPassId, setSendingPassId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: "success" | "info" = "success") => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 4200);
  }, []);

  const bookedSlotKeys = useMemo(() => {
    const set = new Set<string>();
    for (const b of bookings) {
      set.add(`${b.date}|${b.time}`);
    }
    return set;
  }, [bookings]);

  const nextAvailableSlot = useMemo(() => {
    const today = getTodayIso();
    const open = TIME_SLOTS.find((slot) => !bookedSlotKeys.has(`${today}|${slot}`));
    return open ?? TIME_SLOTS[0];
  }, [bookedSlotKeys]);

  const scrollToBooking = useCallback(() => {
    const el = document.getElementById("book-trial");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleSelectProgram = useCallback(
    (program: Program) => {
      setSelectedProgramId(program.id);
      scrollToBooking();
      showToast(`${program.name} pre-selected for your free trial`, "info");
    },
    [scrollToBooking, showToast]
  );

  const handleSelectPlanTrial = useCallback(
    (plan: MembershipPlan) => {
      setSelectedProgramId(plan.recommendedProgramId);
      scrollToBooking();
      showToast(`Starting complimentary trial for ${plan.name}`, "info");
    },
    [scrollToBooking, showToast]
  );

  const handleQuickReserveSlot = useCallback(
    (slot: string) => {
      setPreferredSlot(slot);
      scrollToBooking();
    },
    [scrollToBooking]
  );

  const handleCompleteBooking = useCallback((record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
  }, []);

  const handleSendTestReminder = useCallback(
    async (booking: BookingRecord) => {
      setSendingPassId(booking.passId);
      try {
        const response = await fetch("/api/book", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "test-reminder",
            passId: booking.passId,
            programName: booking.programName,
            coachName: booking.coachName,
            date: booking.date,
            time: booking.time,
            name: booking.name,
            email: booking.email,
            reminderPreference: booking.reminderPreference,
          }),
        });
        const data = (await response.json()) as { message?: string };
        setBookings((prev) =>
          prev.map((item) =>
            item.passId === booking.passId
              ? { ...item, reminderStatus: "Sent" }
              : item
          )
        );
        showToast(
          data.message || `Reminder dispatched for ${booking.name} (${booking.passId})`,
          "success"
        );
      } catch {
        setBookings((prev) =>
          prev.map((item) =>
            item.passId === booking.passId
              ? { ...item, reminderStatus: "Sent" }
              : item
          )
        );
        showToast("Demo Mode: Reminder Scheduled & Preview Ready", "info");
      } finally {
        setSendingPassId(null);
      }
    },
    [showToast]
  );

  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col">
      <Navbar
        onOpenBooking={scrollToBooking}
        onOpenAdmin={() => setAdminOpen(true)}
        bookingCount={bookings.length}
      />

      <main className="flex-1">
        <Hero
          nextAvailableSlot={nextAvailableSlot}
          onBookTrial={scrollToBooking}
          onOpenCoach={() => setChatOpen(true)}
          onQuickReserveSlot={handleQuickReserveSlot}
        />

        <ProgramsGrid onSelectProgram={handleSelectProgram} />

        <MembershipPlans onSelectPlanTrial={handleSelectPlanTrial} />

        <TrialBookingFlow
          selectedProgramId={selectedProgramId}
          onChangeProgramId={setSelectedProgramId}
          preferredSlot={preferredSlot}
          onClearPreferredSlot={() => setPreferredSlot(null)}
          bookedSlotKeys={bookedSlotKeys}
          onCompleteBooking={handleCompleteBooking}
          onPreviewEmail={(record) => setEmailPreviewBooking(record)}
          onSendTestReminder={handleSendTestReminder}
          sendingTest={sendingPassId !== null}
          onNotify={showToast}
        />

        <CoachesSection />

        <TestimonialsAndFooter
          onOpenBooking={scrollToBooking}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      {/* Modals */}
      <AdminDemoModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        bookings={bookings}
        onSendReminderNow={handleSendTestReminder}
        sendingPassId={sendingPassId}
      />

      <ReminderEmailModal
        booking={emailPreviewBooking}
        onClose={() => setEmailPreviewBooking(null)}
        onSendTestReminder={handleSendTestReminder}
        sendingTest={
          emailPreviewBooking !== null && sendingPassId === emailPreviewBooking.passId
        }
      />

      {/* Floating Bottom-Right AI Fitness Concierge */}
      <AIConciergeWidget
        open={chatOpen}
        onToggle={setChatOpen}
        onBookFreeTrial={scrollToBooking}
      />

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 max-w-sm rounded-2xl border border-borderline bg-charcoal-elevated px-4 py-3 shadow-luxury flex items-center gap-2.5 text-xs font-medium text-ivory animate-toast-in"
        >
          {toast.tone === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-gold shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
