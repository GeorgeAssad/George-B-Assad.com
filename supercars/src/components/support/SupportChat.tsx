"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { SupportAnswer } from "@/domain/support";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { IconArrow, IconClose } from "@/components/ui/icons";
import { useI18n } from "@/i18n/use-i18n";
import { closeSupportChat, useSupportChatOpen } from "@/lib/ui-store";
import { LIMITS } from "@/lib/validation";

interface Message { readonly id: number; readonly role: "customer" | "assistant"; readonly text: string }

function ChatBody() {
  const { m } = useI18n();
  const t = m.chat;
  const [messages, setMessages] = useState<Message[]>(() => [{ id: 0, role: "assistant", text: t.greeting }]);
  const [suggestions, setSuggestions] = useState<readonly string[]>(t.start);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputId = useId();

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);

  const send = async (raw: string) => {
    const message = raw.trim().slice(0, LIMITS.supportMessage);
    if (!message || busy) return;
    setMessages((list) => [...list, { id: nextId.current++, role: "customer", text: message }]);
    setText("");
    setSuggestions([]);
    setBusy(true);
    try {
      const res = await fetch("/api/support/message", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message }) });
      if (res.status === 429) throw new Error("rate");
      if (!res.ok) throw new Error("fail");
      const answer = (await res.json()) as SupportAnswer;
      setMessages((list) => [...list, { id: nextId.current++, role: "assistant", text: answer.text }]);
      setSuggestions(answer.suggestions);
    } catch (err) {
      const rate = err instanceof Error && err.message === "rate";
      setMessages((list) => [...list, { id: nextId.current++, role: "assistant", text: rate ? t.rate : t.failed }]);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(text);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-5">
        <div>
          <h2 className="h-display text-[1.75rem]">{t.title}</h2>
          <Badge tone="demo" className="mt-2">{t.badge}</Badge>
        </div>
        <button type="button" onClick={closeSupportChat} className="lg-icon-button bg-fill" aria-label={t.close}><IconClose size={18} /></button>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4" role="log" aria-label={t.log} aria-live="polite">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === "customer" ? "justify-end" : "justify-start"}`}>
            <p dir="auto" className={`max-w-[85%] whitespace-pre-wrap break-words rounded-[1.25rem] px-4 py-2.5 text-[0.9375rem] leading-snug ${message.role === "customer" ? "rounded-ee-md bg-red text-on-red" : "rounded-es-md bg-fill"}`}>{message.text}</p>
          </div>
        ))}
        {busy && <div className="flex justify-start" aria-label={t.typing}><p className="flex gap-1 rounded-[1.25rem] rounded-es-md bg-fill px-4 py-3.5"><span className="size-1.5 animate-pulse rounded-full bg-muted" /><span className="size-1.5 animate-pulse rounded-full bg-muted [animation-delay:150ms]" /><span className="size-1.5 animate-pulse rounded-full bg-muted [animation-delay:300ms]" /></p></div>}
        <div ref={endRef} />
      </div>

      <div className="safe-bottom border-t border-line px-5 pt-3">
        {suggestions.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2" aria-label={t.suggested}>
            {suggestions.map((s) => <li key={s}><button type="button" onClick={() => void send(s)} className="rounded-full bg-fill px-3 py-1.5 text-[0.8125rem] font-medium text-fg hover:bg-[var(--lg-fill-strong)]">{s}</button></li>)}
          </ul>
        )}
        <form onSubmit={onSubmit} className="flex gap-2">
          <label htmlFor={inputId} className="sr-only">{t.your}</label>
          <input id={inputId} dir="auto" value={text} onChange={(e) => setText(e.target.value)} maxLength={LIMITS.supportMessage} autoComplete="off" placeholder={t.placeholder} className="field h-12 flex-1 rounded-full" />
          <button type="submit" disabled={busy || !text.trim()} className="btn btn-primary !min-h-12 !px-4" aria-label={t.send}><IconArrow size={18} /></button>
        </form>
        <p className="pb-1 pt-2 text-center text-xs text-subtle">{t.footnote}</p>
      </div>
    </div>
  );
}

export function SupportChat() {
  const open = useSupportChatOpen();
  const { m } = useI18n();
  return (
    <Dialog open={open} onClose={closeSupportChat} label={m.chat.dialog} placement="right">
      <ChatBody />
    </Dialog>
  );
}
