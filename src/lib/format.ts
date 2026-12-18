import type { Currency, Inventory } from "./types";
import { localeTags, type Locale } from "./i18n";

export function money(brl: number, cur: Currency, inv: Pick<Inventory, "cambio">, locale: Locale, compact = false) {
  const v = cur === "BRL" ? brl : brl / inv.cambio[cur];
  return new Intl.NumberFormat(localeTags[locale], {
    style: "currency",
    currency: cur,
    maximumFractionDigits: compact ? 1 : 0,
    notation: compact ? "compact" : "standard",
  }).format(v);
}

export const num = (n: number, locale: Locale, d = 0) => new Intl.NumberFormat(localeTags[locale], { maximumFractionDigits: d }).format(n);

export function dateStr(iso: string, locale: Locale) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(localeTags[locale], { day: "2-digit", month: "short", year: "numeric" }).format(new Date(y, m - 1, d || 1));
}
