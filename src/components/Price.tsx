"use client";
import { useCurrency } from "./Providers";
import { money } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

/** Price in the visitor's chosen currency. BRL is always the reference value. */
export function Price({ brl, lang, compact, className }: { brl: number; lang: Locale; compact?: boolean; className?: string }) {
  const { currency, cambio } = useCurrency();
  return (
    <span className={className} suppressHydrationWarning>
      {money(brl, currency, { cambio }, lang, compact)}
    </span>
  );
}

export function PriceAlt({ brl, lang }: { brl: number; lang: Locale }) {
  const { currency, cambio } = useCurrency();
  if (currency === "BRL") return <span>{money(brl, "EUR", { cambio }, lang)} · {money(brl, "USD", { cambio }, lang)}</span>;
  return <span>{money(brl, "BRL", { cambio }, lang)}</span>;
}
