import type { BookingRecord, ReminderPreference } from "../types";
import { CLUB_INFO } from "../data/clubData";

export function generatePassId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `APEX-${num}`;
}

export function getReminderLabel(pref: ReminderPreference): string {
  if (pref === "30m") return "30 mins before";
  if (pref === "both") return "Both (1 hr + 30 min)";
  return "1 hour before";
}

export function getUpcomingDates(count = 7): Array<{
  iso: string;
  dayShort: string;
  dateNum: string;
  monthShort: string;
  isToday: boolean;
}> {
  const items = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    items.push({
      iso: `${y}-${m}-${d}`,
      dayShort: i === 0 ? "Today" : dt.toLocaleDateString("en-US", { weekday: "short" }),
      dateNum: String(dt.getDate()),
      monthShort: dt.toLocaleDateString("en-US", { month: "short" }),
      isToday: i === 0,
    });
  }
  return items;
}

export function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function parseLocalStartDate(dateIso: string, timeStr: string): Date {
  const [y, m, d] = dateIso.split("-").map(Number);
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  let hours = 10;
  let minutes = 0;
  if (match) {
    hours = Number(match[1]);
    minutes = Number(match[2]);
    const period = match[3].toUpperCase();
    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
  }
  return new Date(y, (m || 1) - 1, d || 1, hours, minutes, 0, 0);
}

function toIcsUtcString(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function buildGoogleCalendarUrl(booking: BookingRecord): string {
  const start = parseLocalStartDate(booking.date, booking.time);
  const end = new Date(start.getTime() + (booking.durationMinutes || 60) * 60 * 1000);
  const dates = `${toIcsUtcString(start)}/${toIcsUtcString(end)}`;
  const title = `Apex Athletic Club Trial: ${booking.programName} (${booking.passId})`;
  const details = [
    `Pass ID: ${booking.passId}`,
    `Program: ${booking.programName}`,
    `Lead Coach: ${booking.coachName}`,
    `Level: ${booking.fitnessLevel}`,
    `Auto-Reminder: ${getReminderLabel(booking.reminderPreference)}`,
    ``,
    `Arrive 10 minutes early for locker access and coach welcome.`,
    `Front Desk: ${CLUB_INFO.phone}`,
  ].join("\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates,
    details,
    location: CLUB_INFO.fullAddress,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(booking: BookingRecord): string {
  const start = parseLocalStartDate(booking.date, booking.time);
  const end = new Date(start.getTime() + (booking.durationMinutes || 60) * 60 * 1000);
  const now = new Date();

  const summary = escapeIcsText(`Apex Athletic Club — ${booking.programName} Trial (${booking.passId})`);
  const description = escapeIcsText(
    `Pass ID: ${booking.passId}\nCoach: ${booking.coachName}\nFitness Level: ${booking.fitnessLevel}\nReminder: ${getReminderLabel(booking.reminderPreference)}\n\nArrive 10 minutes early for locker suite access. Front Desk: ${CLUB_INFO.phone}`
  );
  const location = escapeIcsText(CLUB_INFO.fullAddress);

  const alarmOffsets =
    booking.reminderPreference === "30m"
      ? [{ trigger: "-PT30M", desc: `30-minute reminder: ${booking.programName} at Apex Athletic Club` }]
      : booking.reminderPreference === "both"
        ? [
            { trigger: "-PT1H", desc: `1-hour reminder: ${booking.programName} at Apex Athletic Club` },
            { trigger: "-PT30M", desc: `30-minute reminder: ${booking.programName} at Apex Athletic Club` },
          ]
        : [{ trigger: "-PT1H", desc: `1-hour reminder: ${booking.programName} at Apex Athletic Club` }];

  const alarms = alarmOffsets
    .map(
      (a) => [
        "BEGIN:VALARM",
        `TRIGGER:${a.trigger}`,
        "ACTION:DISPLAY",
        `DESCRIPTION:${escapeIcsText(a.desc)}`,
        "END:VALARM",
      ].join("\r\n")
    )
    .join("\r\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Apex Athletic Club//Trial Pass Scheduler//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${booking.passId}@apexathleticaustin.com`,
    `DTSTAMP:${toIcsUtcString(now)}`,
    `DTSTART:${toIcsUtcString(start)}`,
    `DTEND:${toIcsUtcString(end)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    "STATUS:CONFIRMED",
    alarms,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcsFile(booking: BookingRecord): void {
  const ics = buildIcsContent(booking);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${booking.passId.toLowerCase()}-apex-trial.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
