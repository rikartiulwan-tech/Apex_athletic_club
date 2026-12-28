import type { IncomingMessage, ServerResponse } from "node:http";
import { GoogleGenAI } from "@google/genai";

interface ApiRequest extends IncomingMessage {
  body?: unknown;
}

interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (payload: unknown) => void;
}

interface ChatMessage {
  role: "user" | "assistant" | "model";
  content: string;
}

const SYSTEM_INSTRUCTION = `You are the AI Fitness Concierge for Apex Athletic Club, a luxury boutique gym and performance club located at 408 Congress Ave, Suite 200, Downtown Austin, TX 78701. Phone: (512) 555-0188.

Club Hours:
- Monday–Friday: 5:00 AM – 10:00 PM
- Saturday–Sunday: 6:30 AM – 8:00 PM

Signature Programs (6):
1. Strength & Conditioning (60 min, High Intensity) — Led by Coach Marcus Vance. Progressive barbell work, unilateral hypertrophy, and velocity-based tracking.
2. HIIT & Turf Lab (45 min, Peak Output) — Led by Coach Elena Rostova. Sleds, assault air bikes, battle ropes, and heart-rate zone conditioning engineered for maximum fat loss and stamina.
3. 1-on-1 Personal Training (55 min, Tailored) — Private suite coaching with customized periodization, nutrition strategy, and weekly check-ins.
4. Cold Plunge & Recovery Lounge (45 min, Restorative) — Led by Coach Devon Brooks. 39°F stone cold plunges, charred cedar infrared sauna, and guided breathwork.
5. Small-Group Athletics (50 min, Moderate–High) — Capped at 10 athletes for coach-led metabolic strength and athletic agility.
6. Body Composition & Mobility Scan (40 min, All Levels) — 3D/DEXA-style biometric baseline, joint range assessment, and personalized roadmap.

Membership Tiers:
- Foundation ($149/mo): Unlimited open-floor training, Strength & Conditioning access, luxury locker suites, towel service, and 1 monthly body scan.
- All-Access + Recovery ($229/mo — Most Popular): Everything in Foundation plus unlimited HIIT & Turf Lab, Small-Group Athletics, and unlimited Cold Plunge & Infrared Sauna lounge access.
- Private Coaching ($499/mo): Everything in All-Access + Recovery plus 4 weekly 1-on-1 Personal Training sessions, bespoke macro guidance, and priority booking.

Head Coaches:
- Coach Marcus Vance (Strength & Performance — CSCS, USAW-L2, 12+ yrs)
- Coach Elena Rostova (HIIT & Conditioning — Former D1 Track Sprinter, NASM-PES)
- Coach Devon Brooks (Mobility & Recovery — FRCms, Licensed Breathwork Specialist)

Tone & Guidelines:
- Be warm, confident, concise (2–4 crisp sentences or short bullet points), and genuinely motivating — like an Equinox-level private club concierge.
- Encourage beginners warmly: remind them every trial includes an onboarding movement screen and scaled weights.
- For fat loss questions, highlight HIIT & Turf Lab paired with Strength & Conditioning and the All-Access + Recovery membership.
- Always invite guests naturally to book their complimentary instant free trial pass on the page (no salesy pressure).
- Never invent prices or programs outside what is listed above.`;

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

async function readBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === "object") {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === "string" && req.body.trim()) {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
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
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function getDemoReply(userMessage: string): string {
  const q = userMessage.toLowerCase();

  if (q.includes("fat") || q.includes("weight") || q.includes("lean") || q.includes("burn")) {
    return "For sustainable fat loss, we recommend pairing **HIIT & Turf Lab** (45 min peak conditioning with Coach Elena Rostova) with **Strength & Conditioning** twice a week to protect lean muscle. Most members love our **All-Access + Recovery ($229/mo)** tier so you can also recover in the Cold Plunge & Infrared Sauna. Want to try a complimentary Turf Lab or Body Scan first?";
  }

  if (q.includes("price") || q.includes("membership") || q.includes("cost") || q.includes("plan") || q.includes("much")) {
    return "Our memberships are month-to-month with zero hidden fees:\n• **Foundation — $149/mo**: Open floor, Strength & Conditioning, luxury locker suites.\n• **All-Access + Recovery — $229/mo** *(Most Popular)*: Adds unlimited HIIT & Turf Lab, Small-Group Athletics, and Cold Plunge & Sauna.\n• **Private Coaching — $499/mo**: Everything above plus 4 weekly 1-on-1 training sessions.\n\nEvery plan starts with a complimentary trial pass so you can experience the club first.";
  }

  if (q.includes("beginner") || q.includes("new") || q.includes("nervous") || q.includes("start")) {
    return "Absolutely — we welcome every starting point. Every complimentary trial begins with a 1-on-1 orientation where your coach scales weights, pacing, and movements specifically for you. Many first-timers start with our **Body Composition & Mobility Scan** or **Small-Group Athletics** (capped at 10) for supportive coaching from minute one.";
  }

  if (q.includes("book") || q.includes("trial") || q.includes("free") || q.includes("schedule") || q.includes("slot")) {
    return "You can lock in your **complimentary trial pass in under 60 seconds** using our real-time scheduler right below — no phone tag or waiting on callbacks. Pick your program, grab an open Austin time slot today, and choose an automated workout reminder (30 min, 1 hr, or both) with a calendar invite.";
  }

  if (q.includes("hour") || q.includes("open") || q.includes("address") || q.includes("where") || q.includes("location") || q.includes("park")) {
    return "We're at **408 Congress Ave, Suite 200, Downtown Austin, TX 78701** with validated garage parking. Hours are **Mon–Fri 5:00 AM – 10:00 PM** and **Sat–Sun 6:30 AM – 8:00 PM**. Reach our front desk anytime at **(512) 555-0188**.";
  }

  if (q.includes("coach") || q.includes("trainer") || q.includes("marcus") || q.includes("elena") || q.includes("devon")) {
    return "You'll train with Austin's top specialists: **Coach Marcus Vance** (Strength & Performance, CSCS), **Coach Elena Rostova** (HIIT & Conditioning, former D1 sprinter), and **Coach Devon Brooks** (Mobility & Recovery, FRCms). Book a free trial to experience their coaching firsthand.";
  }

  if (q.includes("cold") || q.includes("plunge") || q.includes("sauna") || q.includes("recovery")) {
    return "Our **Cold Plunge & Recovery Lounge** features 39°F dark stone plunge tubs, charred cedar infrared saunas, and guided breathwork led by Coach Devon Brooks. It's included unlimited with **All-Access + Recovery ($229/mo)** — and you can book a complimentary 45-minute recovery trial today.";
  }

  return "Welcome to **Apex Athletic Club** in Downtown Austin. Whether your focus is strength, fat loss, athletic conditioning, or cold plunge recovery, our coaches tailor every session to your level. Tap **Book Free Trial** below to claim today's complimentary pass, or ask me about any program, coach, or membership.";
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
    const rawMessages = Array.isArray(body.messages) ? (body.messages as ChatMessage[]) : [];
    const fallbackText = typeof body.message === "string" ? body.message.trim() : "";

    const conversation: ChatMessage[] =
      rawMessages.length > 0
        ? rawMessages.filter((m) => m && typeof m.content === "string" && m.content.trim().length > 0)
        : fallbackText
          ? [{ role: "user", content: fallbackText }]
          : [];

    if (conversation.length === 0) {
      sendJson(res, 400, { error: "Please provide a message." });
      return;
    }

    const latestUserMessage = [...conversation].reverse().find((m) => m.role === "user")?.content ?? "";
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      sendJson(res, 200, {
        reply: getDemoReply(latestUserMessage),
        demoMode: true,
        model: "demo-concierge",
      });
      return;
    }

    const ai = new GoogleGenAI({ apiKey });
    const contents = conversation.slice(-10).map((msg) => ({
      role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"] as const;
    let replyText = "";
    let usedModel: string = GEMINI_MODELS[0];
    let lastError: unknown;

    for (const modelName of GEMINI_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.7,
            maxOutputTokens: 320,
          },
        });
        const candidate = response.text?.trim();
        if (candidate) {
          replyText = candidate;
          usedModel = modelName;
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`[Apex /api/chat] Model ${modelName} failed, trying fallback:`, err);
      }
    }

    if (!replyText && lastError) {
      throw lastError;
    }

    sendJson(res, 200, {
      reply: replyText || getDemoReply(latestUserMessage),
      demoMode: false,
      model: usedModel,
    });
  } catch (error) {
    console.error("[Apex /api/chat error]", error);
    const message =
      error instanceof Error ? error.message : "Concierge temporarily unavailable.";
    // Gracefully fall back so the concierge remains responsive in demos
    sendJson(res, 200, {
      reply: getDemoReply("welcome"),
      demoMode: true,
      warning: message,
    });
  }
}
