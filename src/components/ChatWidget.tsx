"use client";
import { useEffect, useRef, useState } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import { waLink } from "@/lib/site";

type Msg = { role: "user" | "assistant"; content: string };

export function ChatWidget({ lang, t, whatsapp }: { lang: Locale; t: Dict["chat"]; whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const idRef = useRef<string>("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      idRef.current = sessionStorage.getItem("vm-chat-id") || crypto.randomUUID();
      sessionStorage.setItem("vm-chat-id", idRef.current);
      const saved = sessionStorage.getItem("vm-chat");
      // Restore the conversation after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setMsgs(JSON.parse(saved));
    } catch {
      idRef.current = Math.random().toString(36).slice(2);
    }
  }, []);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("vm-chat-open", show);
    return () => window.removeEventListener("vm-chat-open", show);
  }, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
    try { sessionStorage.setItem("vm-chat", JSON.stringify(msgs)); } catch {}
  }, [msgs]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setErr(false);
    const next: Msg[] = [...msgs, { role: "user", content: text }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: idRef.current, lang, page: location.pathname, messages: next }),
      });
      if (!r.ok || !r.body) throw new Error();
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: acc }]);
      }
      if (!acc) throw new Error();
    } catch {
      setErr(true);
      setMsgs(next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} className="fixed bottom-4 right-4 z-50 hidden h-14 lg:flex items-center gap-2 rounded-full bg-ink px-5 text-white shadow-lg">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5h16v11H8l-4 4z" /></svg>
          <span className="text-sm font-medium">{t.open}</span>
        </button>
      )}
      {open && (
        <div role="dialog" aria-label={t.title} className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] lg:inset-auto lg:bottom-4 lg:right-4 lg:max-h-[80svh] lg:w-[380px] lg:rounded-3xl lg:pt-0 lg:pb-0 lg:shadow-2xl lg:ring-1 lg:ring-ink/10">
          <div className="flex items-center justify-between bg-ink px-4 py-3 text-white">
            <p className="font-medium">{t.title}</p>
            <button onClick={() => setOpen(false)} aria-label="Close" className="h-9 w-9 text-xl">×</button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-[15px]">
            <p className="rounded-xl bg-mist p-3">{t.hello}</p>
            {msgs.map((m, i) => (
              <p key={i} className={`whitespace-pre-wrap rounded-xl p-3 ${m.role === "user" ? "ml-8 bg-ink text-white" : "mr-4 bg-mist"}`}>
                {m.content || "…"}
              </p>
            ))}
            {err && (
              <p className="text-sm text-red-700">
                {t.error} <a className="underline" href={waLink(whatsapp, "Vila do Mar")}>WhatsApp</a>
              </p>
            )}
            <div ref={endRef} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-ink/10 p-3">
            <input id="chat-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.placeholder} aria-label={t.placeholder} maxLength={1500} className="h-11 flex-1 rounded-full bg-mist px-4 text-base outline-none focus:ring-2 focus:ring-sea" />
            <button disabled={busy} className="btn-gold h-11 rounded-full px-4 text-sm font-medium text-ink disabled:opacity-50">{t.send}</button>
          </form>
          <p className="px-4 pb-3 text-[11px] text-ink/50">{t.ai}</p>
        </div>
      )}
    </>
  );
}
