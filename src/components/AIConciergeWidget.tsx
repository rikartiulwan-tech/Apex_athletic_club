import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, ArrowRight, Bot } from "lucide-react";
import type { ChatMessage } from "../types";

interface AIConciergeWidgetProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  onBookFreeTrial: () => void;
}

const QUICK_REPLIES = [
  "Best for fat loss?",
  "Membership prices?",
  "Beginner friendly?",
  "Book a free trial",
];

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={i > 0 ? "mt-1.5" : ""}>
        {parts.map((part, idx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={idx} className="font-semibold text-ivory">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </p>
    );
  });
}

export default function AIConciergeWidget({
  open,
  onToggle,
  onBookFreeTrial,
}: AIConciergeWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Welcome to **Apex Athletic Club** in Downtown Austin. I'm your AI Fitness Concierge — ask me about programs, coaches, memberships, or let me match you to the right free trial.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await response.json()) as {
        reply?: string;
        demoMode?: boolean;
      };
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            "I'd love to help you pick the best program — tap **Book Free Trial** below to lock in an Austin slot today!",
          demoMode: data.demoMode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            "Our AI concierge is in quick preview mode. Every new guest gets a complimentary trial pass with coach welcome and cold plunge tour — click **Book Free Trial** below to reserve your spot.",
          demoMode: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Chat Panel */}
      {open && (
        <div
          className="mb-3 w-[calc(100vw-2.5rem)] max-w-[380px] rounded-3xl border border-borderline bg-charcoal shadow-luxury overflow-hidden flex flex-col animate-fade-in-up"
          style={{ height: "min(520px, calc(100vh - 110px))" }}
          role="dialog"
          aria-label="AI Fitness Concierge"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-borderline bg-obsidian/90">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 border border-gold/35 text-gold">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-ivory leading-tight">
                  AI Fitness Concierge
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-emerald">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald animate-pulse" />
                  Online · Apex Austin
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close AI Concierge"
              className="rounded-full p-1.5 text-muted hover:text-ivory hover:bg-charcoal transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-obsidian/35">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    m.role === "user"
                      ? "bg-gold text-obsidian font-medium rounded-br-md"
                      : "bg-charcoal-elevated border border-borderline text-ivory/90 rounded-bl-md"
                  }`}
                >
                  {m.role === "user" ? m.content : renderFormattedText(m.content)}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-charcoal-elevated border border-borderline px-4 py-3 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-gold animate-bounce [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-gold animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick-Reply Chips */}
          <div className="px-3.5 pt-2.5 pb-2 border-t border-borderline bg-charcoal">
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {QUICK_REPLIES.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(chip)}
                  className="rounded-full border border-borderline bg-obsidian px-2.5 py-1 text-[11px] font-medium text-ivory/85 hover:border-gold/55 hover:text-gold transition-colors disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about programs, pricing, beginners…"
                className="flex-1 rounded-xl border border-borderline bg-obsidian px-3.5 py-2.5 text-xs text-ivory placeholder:text-muted/70 focus:border-gold focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-gradient text-obsidian hover:brightness-105 disabled:opacity-40 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Primary Conversion Button */}
            <button
              type="button"
              onClick={() => {
                onToggle(false);
                onBookFreeTrial();
              }}
              className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-gold/40 bg-gold/10 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-obsidian transition-all"
            >
              <span>Book Free Trial</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => onToggle(!open)}
        aria-label={open ? "Minimize AI Fitness Concierge" : "Open AI Fitness Concierge"}
        className="group inline-flex items-center gap-2.5 rounded-full bg-gold-gradient px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-gold hover:brightness-105 active:scale-[0.98] transition-all"
      >
        {open ? (
          <>
            <X className="w-4 h-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>AI Concierge</span>
          </>
        )}
      </button>
    </div>
  );
}
