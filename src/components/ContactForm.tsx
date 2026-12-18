"use client";
import { useState } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import { waLink } from "@/lib/site";

export function ContactForm({ lang, t, units, whatsapp, unit }: { lang: Locale; t: Dict["contact"]; units: string[]; whatsapp: string; unit?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const field = "h-12 w-full rounded-xl bg-white px-4 text-base ring-1 ring-ink/15 focus:ring-2 focus:ring-sea outline-none";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, idioma: lang, pagina: location.pathname }) });
      if (!r.ok) throw new Error();
      setState("sent");
      e.currentTarget?.reset();
    } catch {
      setState("error");
    }
  }

  if (state === "sent") return <p className="rounded-2xl bg-white p-6 text-lg ring-1 ring-ink/10">{t.sent}</p>;
  return (
    <form onSubmit={submit} className="grid gap-3">
      <input id="lead-nome" name="nome" required placeholder={t.name} aria-label={t.name} className={field} autoComplete="name" />
      <div className="grid gap-3 sm:grid-cols-2">
        <input id="lead-email" name="email" type="email" required placeholder={t.email} aria-label={t.email} className={field} autoComplete="email" />
        <input id="lead-telefone" name="telefone" placeholder={t.phone} aria-label={t.phone} className={field} autoComplete="tel" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input id="lead-pais" name="pais" placeholder={t.country} aria-label={t.country} className={field} autoComplete="country-name" />
        <select id="lead-unidade" name="unidade" aria-label={t.unit} className={field} defaultValue={unit ?? ""}>
          <option value="">{t.unit}: {t.any}</option>
          {units.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
      </div>
      <textarea id="lead-mensagem" name="mensagem" rows={4} placeholder={t.message} aria-label={t.message} className={`${field} h-auto py-3`} />
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={state === "sending"} className="h-12 rounded-full bg-sea px-8 font-medium text-white disabled:opacity-60">
          {state === "sending" ? t.sending : t.send}
        </button>
        <a href={waLink(whatsapp, unit ? `Vila do Mar ${unit}` : "Vila do Mar")} className="h-12 content-center rounded-full px-5 ring-1 ring-ink/20">{t.whatsapp}</a>
      </div>
      {state === "error" && <p className="text-sm text-red-700">{t.error}</p>}
      <p className="text-xs text-ink/55">{t.consent}</p>
    </form>
  );
}
