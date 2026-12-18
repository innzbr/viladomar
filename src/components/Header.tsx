"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { locales, localeNames, type Locale, type Dict } from "@/lib/i18n";
import { useCurrency } from "./Providers";
import type { Currency } from "@/lib/types";

export function Header({ lang, t }: { lang: Locale; t: Dict }) {
  const path = usePathname();
  const router = useRouter();
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const home = `/${lang}`;
  const nav = [
    [`${home}#residencias`, t.nav.residences],
    [`${home}#maquete`, t.nav.model],
    [`${home}#projeto`, t.nav.project],
    [`${home}#localizacao`, t.nav.location],
    [`/${lang}/residencia`, t.nav.residency],
  ];
  const switchLang = (l: string) => router.push(path.replace(/^\/[a-z]{2}/, `/${l}`));
  const sel = "h-9 rounded-full border border-white/30 bg-transparent px-3 text-sm text-white [&>option]:text-ink";
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-sea-deep/85 pt-[env(safe-area-inset-top)] text-white backdrop-blur">
      <div className="container-x flex h-14 items-center gap-4 lg:h-16">
        <Link href={home} className="font-display text-xl font-light tracking-wide" aria-label="CSQ Vila do Mar">
          Vila do Mar
        </Link>
        <nav className="ml-6 hidden gap-6 text-sm lg:flex">
          {nav.map(([h, l]) => (
            <Link key={h} href={h} className="opacity-85 hover:opacity-100">{l}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <label className="sr-only" htmlFor="lang">{t.language}</label>
          <select id="lang" className={sel} value={lang} onChange={(e) => switchLang(e.target.value)}>
            {locales.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
          </select>
          <label className="sr-only" htmlFor="cur">{t.currency}</label>
          <select id="cur" className={sel} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
            {(["EUR", "USD", "BRL"] as Currency[]).map((c) => <option key={c}>{c}</option>)}
          </select>
          <Link href={`${home}#contato`} className="hidden h-10 items-center rounded-full bg-gold px-4 text-sm font-medium text-ink sm:inline-flex">
            {t.nav.contact}
          </Link>
          <button className="hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 24 24" className="mx-auto h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
      </div>
      {open && (
        <nav className="container-x grid gap-1 pb-4 lg:hidden">
          {[...nav, [`${home}#contato`, t.nav.contact]].map(([h, l]) => (
            <Link key={h} href={h} onClick={() => setOpen(false)} className="py-2 text-base">{l}</Link>
          ))}
          <p className="pt-2 text-xs opacity-70">{locales.map((l) => localeNames[l]).join(" · ")}</p>
        </nav>
      )}
    </header>
  );
}
