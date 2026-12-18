import { locales, localeTags, type Locale } from "./i18n";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://viladomar.vercel.app";

/** canonical + hreflang for a path that exists in every language ("" = home) */
export function alternates(lang: Locale, path: string) {
  const languages: Record<string, string> = Object.fromEntries(locales.map((l) => [localeTags[l], `/${l}${path}`]));
  languages["x-default"] = `/en${path}`;
  return { canonical: `/${lang}${path}`, languages };
}

export const waLink = (phone: string, text: string) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
