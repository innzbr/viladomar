import Link from "next/link";
import type { Dict, Locale } from "@/lib/i18n";
import { locales, localeNames } from "@/lib/i18n";
import type { Inventory } from "@/lib/types";
import { dateStr } from "@/lib/format";

export function Footer({ lang, t, inv }: { lang: Locale; t: Dict; inv: Inventory }) {
  return (
    <footer className="bg-sea-deep text-white/80">
      <div className="container-x grid gap-8 py-12 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-medium tracking-tight text-white">CSQ Vila do Mar</p>
          <p className="mt-2 text-sm">{inv.empreendimento.endereco}</p>
          <p className="mt-4 max-w-xl text-xs leading-relaxed text-white/60">{t.footer.legal}</p>
          <p className="mt-2 text-xs text-white/60">{t.unit.fxNote} {dateStr(inv.cambio.data, lang)}.</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 text-white">{t.contact.title.split(" ").slice(0, 3).join(" ")}</p>
          <p>{inv.contato.telefone}</p>
          <a className="underline" href={`https://wa.me/${inv.contato.whatsapp}`}>WhatsApp</a>
          <p className="mt-3 text-xs">{t.footer.builder}</p>
        </div>
        <nav className="grid content-start gap-1 text-sm" aria-label={t.language}>
          {locales.map((l) => (
            <Link key={l} href={`/${l}`} hrefLang={l} className={l === lang ? "text-white" : ""}>{localeNames[l]}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
