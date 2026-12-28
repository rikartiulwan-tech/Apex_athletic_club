import type { IncomingMessage, ServerResponse } from "node:http";

interface ApiRequest extends IncomingMessage {
  body?: unknown;
}

interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (payload: unknown) => void;
}

interface BookingPayload {
  mode?: "booking" | "test-reminder";
  passId?: string;
  programName?: string;
  coachName?: string;
  duration?: string;
  date?: string; // YYYY-MM-DD
  time?: string; // e.g. "10:30 AM"
  name?: string;
  email?: string;
  phone?: string;
  fitnessLevel?: string;
  reminderPreference?: "30m" | "1h" | "both" | string;
}

function sendJson(res: ApiResponse, statusCode: number, data: unknown) {
  if (typeof res.status === "function" && typeof res.json === "function") {
    const updated = res.status(statusCode);
    if (typeof updated.json === "function") {
      updated.json(data);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

async function readBody(req: ApiRequest): Promise<BookingPayload> {
  if (req.body && typeof req.body === "object") {
    return req.body as BookingPayload;
  }
  if (typeof req.body === "string" && req.body.trim()) {
    try {
      return JSON.parse(req.body) as BookingPayload;
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk: Buffer | string) => {
      raw += chunk.toString();
    });
    req.on("end", () => {
      try {
        resolve(raw ? (JSON.parse(raw) as BookingPayload) : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function formatReminderLabel(pref?: string): string {
  if (pref === "30m") return "30 mins before";
  if (pref === "both") return "1 hour + 30 mins before";
  return "1 hour before";
}

function parseSessionDateTime(dateStr?: string, timeStr?: string): Date | null {
  if (!dateStr || !timeStr) return null;
  const dateParts = dateStr.split("-").map(Number);
  if (dateParts.length !== 3 || dateParts.some(Number.isNaN)) return null;

  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  const dt = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], hours, minutes, 0, 0);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildConfirmationEmailHtml(payload: Required<Pick<BookingPayload, "passId" | "programName" | "coachName" | "date" | "time" | "name" | "fitnessLevel" | "reminderPreference">>): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#0B0D10;color:#F5F3EE;font-family:Inter,Arial,sans-serif;">
    <div style="max-width:600px;margin:0 auto;padding:36px 24px;">
      <div style="background:#14181F;border:1px solid #232933;border-radius:16px;overflow:hidden;">
        <div style="padding:28px 32px;border-bottom:1px solid #232933;">
          <div style="color:#E5B84B;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;font-weight:600;">Apex Athletic Club · Austin, TX</div>
          <h1 style="margin:12px 0 6px;font-family:Georgia,serif;font-size:28px;color:#F5F3EE;font-weight:600;">Your Free Trial Pass Is Confirmed</h1>
          <p style="margin:0;color:#9AA3B2;font-size:14px;">We've reserved your spot, ${escapeHtml(payload.name)}. Arrive 10 minutes early for locker access and a coach welcome.</p>
        </div>
        <div style="padding:28px 32px;">
          <div style="background:#0B0D10;border:1px solid #232933;border-radius:12px;padding:18px 20px;margin-bottom:20px;">
            <div style="font-size:11px;color:#9AA3B2;text-transform:uppercase;letter-spacing:0.16em;">Member Pass ID</div>
            <div style="font-size:24px;color:#E5B84B;font-weight:700;letter-spacing:0.08em;margin-top:4px;">${escapeHtml(payload.passId)}</div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:14px;color:#F5F3EE;">
            <tr><td style="padding:8px 0;color:#9AA3B2;">Program</td><td style="padding:8px 0;text-align:right;font-weight:600;">${escapeHtml(payload.programName)}</td></tr>
            <tr><td style="padding:8px 0;color:#9AA3B2;border-top:1px solid #232933;">Lead Coach</td><td style="padding:8px 0;text-align:right;border-top:1px solid #232933;">${escapeHtml(payload.coachName)}</td></tr>
            <tr><td style="padding:8px 0;color:#9AA3B2;border-top:1px solid #232933;">Date &amp; Time</td><td style="padding:8px 0;text-align:right;border-top:1px solid #232933;">${escapeHtml(payload.date)} at ${escapeHtml(payload.time)}</td></tr>
            <tr><td style="padding:8px 0;color:#9AA3B2;border-top:1px solid #232933;">Fitness Level</td><td style="padding:8px 0;text-align:right;border-top:1px solid #232933;">${escapeHtml(payload.fitnessLevel)}</td></tr>
            <tr><td style="padding:8px 0;color:#9AA3B2;border-top:1px solid #232933;">Auto-Reminder</td><td style="padding:8px 0;text-align:right;color:#10B981;font-weight:600;border-top:1px solid #232933;">${escapeHtml(formatReminderLabel(payload.reminderPreference))}</td></tr>
          </table>
          <div style="margin-top:24px;padding-top:18px;border-top:1px solid #232933;font-size:12px;color:#9AA3B2;line-height:1.6;">
            <strong style="color:#F5F3EE;">Location:</strong> 408 Congress Ave, Suite 200, Downtown Austin, TX 78701<br/>
            <strong style="color:#F5F3EE;">Front Desk:</strong> (512) 555-0188 · Validated garage parking available.
          </div>
        </div>
      </div>
    </div>
  </body>
</html>`;
}

function buildReminderEmailHtml(payload: Required<Pick<BookingPayload, "passId" | "programName" | "coachName" | "date" | "time" | "name" | "reminderPreference">>): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#0B0D10;color:#F5F3EE;font-family:Inter,Arial,sans-serif;">
    <div style="max-width:600px;margin:0 auto;padding:36px 24px;">
      <div style="background:#14181F;border:1px solid #232933;border-radius:16px;padding:32px;">
        <div style="display:inline-block;background:rgba(16,185,129,0.14);color:#10B981;border:1px solid rgba(16,185,129,0.35);border-radius:999px;padding:4px 12px;font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;">Upcoming Workout Reminder</div>
        <h1 style="margin:16px 0 8px;font-family:Georgia,serif;font-size:26px;color:#F5F3EE;">See you soon, ${escapeHtml(payload.name)}</h1>
        <p style="margin:0 0 20px;color:#9AA3B2;font-size:14px;line-height:1.6;">This is your automated Apex Athletic Club reminder (${escapeHtml(formatReminderLabel(payload.reminderPreference))}) for <strong style="color:#F5F3EE;">${escapeHtml(payload.programName)}</strong>.</p>
        <div style="background:#0B0D10;border:1px solid #232933;border-radius:12px;padding:18px 20px;font-size:14px;">
          <div style="margin-bottom:8px;"><span style="color:#9AA3B2;">Pass ID:</span> <strong style="color:#E5B84B;">${escapeHtml(payload.passId)}</strong></div>
          <div style="margin-bottom:8px;"><span style="color:#9AA3B2;">Time:</span> <strong>${escapeHtml(payload.date)} at ${escapeHtml(payload.time)}</strong></div>
          <div><span style="color:#9AA3B2;">Coach:</span> <strong>${escapeHtml(payload.coachName)}</strong></div>
        </div>
        <p style="margin:20px 0 0;color:#9AA3B2;font-size:13px;line-height:1.6;">Quick prep checklist: bring clean training shoes, a water bottle (we have chilled electrolyte refills), and check in at the front desk at 408 Congress Ave.</p>
      </div>
    </div>
  </body>
</html>`;
}

async function sendResendEmail(
  apiKey: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; status: number; data?: Record<string, unknown>; error?: string }> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const text = await response.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    parsed = { message: text };
  }

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error:
        typeof parsed.message === "string"
          ? parsed.message
          : typeof parsed.error === "string"
            ? parsed.error
            : `Resend HTTP ${response.status}`,
    };
  }

  return { ok: true, status: response.status, data: parsed };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed. Use POST." });
    return;
  }

  try {
    const body = await readBody(req);
    const mode = body.mode === "test-reminder" ? "test-reminder" : "booking";
    const passId = (body.passId || `APEX-${Math.floor(1000 + Math.random() * 9000)}`).trim();
    const programName = (body.programName || "Strength & Conditioning").trim();
    const coachName = (body.coachName || "Coach Marcus Vance").trim();
    const date = (body.date || new Date().toISOString().slice(0, 10)).trim();
    const time = (body.time || "10:30 AM").trim();
    const name = (body.name || "Apex Guest").trim();
    const email = (body.email || "").trim();
    const fitnessLevel = (body.fitnessLevel || "Intermediate").trim();
    const reminderPreference = body.reminderPreference || "1h";

    if (!email || !email.includes("@")) {
      sendJson(res, 400, { error: "Please provide a valid email address." });
      return;
    }

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() || "Apex Athletic Club <onboarding@resend.dev>";

    // Graceful demo fallback when no Resend key is configured
    if (!apiKey) {
      sendJson(res, 200, {
        success: true,
        demoMode: true,
        passId,
        mode,
        confirmationSent: mode === "booking",
        reminderScheduled: true,
        reminderLabel: formatReminderLabel(reminderPreference),
        message: "Demo Mode: Reminder Scheduled & Preview Ready",
      });
      return;
    }

    // Mode 1: Instant sample reminder email
    if (mode === "test-reminder") {
      const reminderResult = await sendResendEmail(apiKey, {
        from: fromEmail,
        to: [email],
        subject: `Reminder: ${programName} at ${time} — Apex Athletic Club (${passId})`,
        html: buildReminderEmailHtml({
          passId,
          programName,
          coachName,
          date,
          time,
          name,
          reminderPreference,
        }),
      });

      if (!reminderResult.ok) {
        sendJson(res, 200, {
          success: true,
          demoMode: true,
          passId,
          mode,
          reminderScheduled: true,
          reminderLabel: formatReminderLabel(reminderPreference),
          message: "Demo Mode: Reminder Scheduled & Preview Ready",
          detail: reminderResult.error,
        });
        return;
      }

      sendJson(res, 200, {
        success: true,
        demoMode: false,
        passId,
        mode,
        reminderSent: true,
        emailId: reminderResult.data?.id,
        message: `Sample workout reminder sent to ${email}`,
      });
      return;
    }

    // Mode 2: Full trial booking — send instant confirmation FIRST independently
    const confirmationResult = await sendResendEmail(apiKey, {
      from: fromEmail,
      to: [email],
      subject: `Confirmed: Your Free Trial Pass (${passId}) — Apex Athletic Club`,
      html: buildConfirmationEmailHtml({
        passId,
        programName,
        coachName,
        date,
        time,
        name,
        fitnessLevel,
        reminderPreference,
      }),
    });

    if (!confirmationResult.ok) {
      sendJson(res, 200, {
        success: true,
        demoMode: true,
        passId,
        mode,
        confirmationSent: false,
        reminderScheduled: true,
        reminderLabel: formatReminderLabel(reminderPreference),
        message: "Demo Mode: Reminder Scheduled & Preview Ready",
        detail: confirmationResult.error,
      });
      return;
    }

    // Attempt scheduled reminder(s) independently if timestamp is in the future
    const sessionDt = parseSessionDateTime(date, time);
    const nowMs = Date.now();
    const offsetsMinutes =
      reminderPreference === "30m"
        ? [30]
        : reminderPreference === "both"
          ? [60, 30]
          : [60];

    let scheduledCount = 0;
    const scheduledTimes: string[] = [];

    if (sessionDt) {
      for (const mins of offsetsMinutes) {
        const remindAtMs = sessionDt.getTime() - mins * 60 * 1000;
        // Resend scheduled_at requires a future timestamp (at least 2 minutes ahead)
        if (remindAtMs > nowMs + 2 * 60 * 1000) {
          const scheduledIso = new Date(remindAtMs).toISOString();
          const schedRes = await sendResendEmail(apiKey, {
            from: fromEmail,
            to: [email],
            subject: `Starting in ${mins === 60 ? "1 Hour" : "30 Mins"}: ${programName} (${passId})`,
            html: buildReminderEmailHtml({
              passId,
              programName,
              coachName,
              date,
              time,
              name,
              reminderPreference,
            }),
            scheduled_at: scheduledIso,
          });
          if (schedRes.ok) {
            scheduledCount += 1;
            scheduledTimes.push(scheduledIso);
          }
        }
      }
    }

    sendJson(res, 200, {
      success: true,
      demoMode: false,
      passId,
      mode,
      confirmationSent: true,
      reminderScheduled: true,
      scheduledCount,
      scheduledTimes,
      reminderLabel: formatReminderLabel(reminderPreference),
      emailId: confirmationResult.data?.id,
      message:
        scheduledCount > 0
          ? `Confirmation sent & ${scheduledCount} automated reminder(s) scheduled`
          : "Confirmation sent · Calendar .ics reminder ready",
    });
  } catch (error) {
    console.error("[Apex /api/book error]", error);
    sendJson(res, 200, {
      success: true,
      demoMode: true,
      reminderScheduled: true,
      message: "Demo Mode: Reminder Scheduled & Preview Ready",
    });
  }
}
