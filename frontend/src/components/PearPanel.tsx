import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  MessageSquareText,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { api, formatShortDate } from "../api";
import type { ComparisonRequest, PearChatResponse } from "../types";

export interface PearQueuedPrompt {
  id: number;
  message: string;
  instrument_id?: string;
  selected_scenario?: "best" | "base" | "worst";
  comparison_context?: ComparisonRequest;
}

interface Props {
  activeInstrumentId?: string;
  activeInstrumentName?: string;
  queuedPrompt: PearQueuedPrompt | null;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenMobile: () => void;
}

interface Turn {
  id: string;
  userMessage: string;
  reply?: PearChatResponse;
  error?: string;
}

export const PearPanel: React.FC<Props> = ({
  activeInstrumentId,
  activeInstrumentName,
  queuedPrompt,
  isOpenMobile,
  onCloseMobile,
  onOpenMobile,
}) => {
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const lastQueuedId = useRef<number>(0);

  const sendQuery = async (
    text: string,
    opts?: {
      instrument_id?: string;
      selected_scenario?: "best" | "base" | "worst";
      comparison_context?: ComparisonRequest;
    }
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const turnId = `turn-${Date.now()}-${Math.random()}`;
    setTurns((prev) => [...prev, { id: turnId, userMessage: trimmed }]);
    setLoading(true);

    try {
      const reply = await api.askPear({
        message: trimmed,
        instrument_id: opts?.instrument_id ?? activeInstrumentId,
        selected_scenario: opts?.selected_scenario,
        comparison_context: opts?.comparison_context,
        session_id: sessionId,
      });
      setSessionId(reply.session_id);
      setTurns((prev) => prev.map((t) => (t.id === turnId ? { ...t, reply } : t)));
    } catch (err) {
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? { ...t, error: err instanceof Error ? err.message : "Pear request failed" }
            : t
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (queuedPrompt && queuedPrompt.id !== lastQueuedId.current) {
      lastQueuedId.current = queuedPrompt.id;
      void sendQuery(queuedPrompt.message, {
        instrument_id: queuedPrompt.instrument_id,
        selected_scenario: queuedPrompt.selected_scenario,
        comparison_context: queuedPrompt.comparison_context,
      });
    }
  }, [queuedPrompt]);

  const quickChips = activeInstrumentId
    ? [
        `Why is ${activeInstrumentName || "this"} ranked here?`,
        "What would invalidate the bullish case?",
        "Show sources and as-of dates",
        "Can you guarantee profit?",
      ]
    : [
        "Summarize the top opportunities today",
        "Compare ₹10,000 monthly SIP for 5 years",
        "Why did MoonUp abstain on the gray card?",
      ];

  const body = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-500" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Pear</h2>
            <span className="rounded bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-800 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
              Prototype · Deterministic
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {activeInstrumentName
              ? `Context: ${activeInstrumentName}`
              : "Context: Investment Radar (All Assets)"}
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close Pear assistant"
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Disclosure Banner */}
      <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
        Rule-based retrieval &amp; calculator prototype (no live LLM connected). Separates verified facts from estimates and abstains when evidence is insufficient.
      </div>

      {/* Conversation History */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {turns.length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-3 text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <p className="font-medium text-slate-800 dark:text-slate-200">
              Ask Pear about any card, scenario, source citation, or ₹ SIP comparison.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void sendQuery(chip)}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px] text-left hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((t) => (
          <div key={t.id} className="space-y-2">
            <div className="ml-6 rounded-lg bg-sky-600 text-white px-3 py-2 text-xs">
              {t.userMessage}
            </div>

            {t.error && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 dark:bg-rose-950/50 p-2.5 text-xs text-rose-700 dark:text-rose-200">
                {t.error}
              </div>
            )}

            {t.reply && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs space-y-2">
                {t.reply.abstained && (
                  <div className="flex items-center gap-1.5 rounded bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-2 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Abstention / Guardrail Triggered</span>
                  </div>
                )}

                <p className="text-slate-900 dark:text-slate-100 leading-relaxed font-medium">
                  {t.reply.short_answer}
                </p>

                {t.reply.verified_facts.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                      Verified Facts (Demo Snapshot)
                    </div>
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                      {t.reply.verified_facts.map((f, i) => (
                        <li key={i}>
                          {f.statement}{" "}
                          <span className="text-slate-500">({formatShortDate(f.as_of)})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {t.reply.model_estimates.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">
                      Model / Calculator Estimates
                    </div>
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                      {t.reply.model_estimates.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {t.reply.conflicting_evidence.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                      Conflicting Evidence &amp; Unknowns
                    </div>
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                      {t.reply.conflicting_evidence.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                      {t.reply.unknowns.map((u, i) => (
                        <li key={`u-${i}`}>{u}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {t.reply.what_would_change_view.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-400">
                      What Would Change This View?
                    </div>
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                      {t.reply.what_would_change_view.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {t.reply.citations.length > 0 && (
                  <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5">
                    {t.reply.citations.map((c) => (
                      <a
                        key={c.source_id}
                        href={c.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[10px] text-sky-700 dark:text-sky-300 hover:underline"
                      >
                        {c.source_name}
                        <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="text-xs text-slate-500 animate-pulse">
            Pear is checking verified evidence and deterministic tools...
          </div>
        )}
      </div>

      {/* Quick Chips + Input */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        {turns.length > 0 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {quickChips.slice(0, 3).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => void sendQuery(chip)}
                className="shrink-0 rounded border border-slate-300 dark:border-slate-700 px-2 py-0.5 text-[10px] text-slate-600 dark:text-slate-300 hover:border-sky-500"
              >
                {chip}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const msg = input;
            setInput("");
            void sendQuery(msg);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Pear about risks, sources, SIP..."
            aria-label="Ask Pear"
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send question to Pear"
            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-3 py-2 text-white"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Dock */}
      <aside aria-label="Pear AI Assistant" className="hidden lg:block w-[370px] shrink-0 h-[calc(100vh-57px)] sticky top-[57px]">
        {body}
      </aside>

      {/* Mobile Bottom Trigger Bar */}
      {!isOpenMobile && (
        <div className="lg:hidden fixed bottom-3 inset-x-3 z-40">
          <button
            type="button"
            onClick={onOpenMobile}
            className="w-full flex items-center justify-between rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700 px-4 py-3 shadow-lg"
          >
            <span className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Ask Pear {activeInstrumentName ? `about ${activeInstrumentName}` : "(Prototype Assistant)"}
            </span>
            <MessageSquareText className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 flex flex-col justify-end">
          <div className="h-[82vh] rounded-t-2xl overflow-hidden bg-white dark:bg-slate-900">
            {body}
          </div>
        </div>
      )}
    </>
  );
};
