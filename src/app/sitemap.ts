import type { MetadataRoute } from "next";
import { getInventory, isAvailable } from "@/lib/inventory";
import { locales, localeTags } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

function entry(path: string, priority: number): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map((l) => [localeTags[l], `${SITE_URL}/${l}${path}`]));
  return locales.map((l) => ({
    url: `${SITE_URL}/${l}${path}`,
    changeFrequency: "weekly" as const,
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const inv = await getInventory();
  return [
    ...entry("", 1),
    ...entry("/residencia", 0.8),
    ...inv.unidades.filter(isAvailable).flatMap((u) => entry(`/unidades/${u.apto}`, 0.7)),
  ];
}
