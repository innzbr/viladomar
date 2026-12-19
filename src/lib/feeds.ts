import { getInventory, isAvailable } from "./inventory";
import { SITE_URL } from "./site";
import type { Inventory, Unit } from "./types";
import { db, schema } from "@/db";

const GALLERY = ["fachada-praia", "frente-mar", "aereo-lazer", "deck-piscina", "piscina-raia", "praia", "lazer-aereo"];

/** Units that go to the portals: available, priced and (when the DB is on) flagged "publicar". */
export async function feedUnits(): Promise<{ inv: Inventory; units: Unit[] }> {
  const inv = await getInventory();
  let hidden = new Set<string>();
  if (db) {
    const rows = await db.select({ id: schema.units.id, publicar: schema.units.publicar }).from(schema.units);
    hidden = new Set(rows.filter((r) => !r.publicar).map((r) => r.id));
  }
  return { inv, units: inv.unidades.filter((u) => isAvailable(u) && !hidden.has(u.id)) };
}

export function unitImages(inv: Inventory, u: Unit): string[] {
  const t = inv.tipos[String(u.tipo)];
  const plans = [t?.plano, t?.plano2].filter(Boolean).map((p) => `${SITE_URL}${p}`);
  return [...GALLERY.map((g) => `${SITE_URL}/img/${g}.jpg`), ...plans];
}

export function unitTitle(u: Unit, lang: "en" | "pt" | "es" | "de" | "fr" | "it" = "en") {
  const kind = { Apartamento: "apartment", Garden: "garden residence", Cobertura: "penthouse" }[u.categoria];
  const t = {
    en: `Beachfront ${kind} ${u.apto}, João Pessoa, Brazil`,
    pt: `${u.categoria} ${u.apto} frente mar, João Pessoa`,
    es: `Residencia ${u.apto} frente al mar, João Pessoa, Brasil`,
    de: `Residenz ${u.apto} direkt am Strand, João Pessoa, Brasilien`,
    fr: `Résidence ${u.apto} pieds dans l'eau, João Pessoa, Brésil`,
    it: `Residenza ${u.apto} fronte mare, João Pessoa, Brasile`,
  };
  return t[lang];
}

export function unitDesc(inv: Inventory, u: Unit, lang: "en" | "pt" | "es" | "de" | "fr" | "it" = "en") {
  const t = inv.tipos[String(u.tipo)];
  const suites = t?.suites ?? 3;
  const d = {
    en: `${u.area ? `${u.area} m² ` : ""}${u.categoria === "Cobertura" ? "penthouse" : "residence"} at CSQ Vila do Mar, a beachfront development on 100 m of Jardim Oceania beach in João Pessoa, Brazil. ${suites} suites, gourmet balcony, ${u.vagas} parking spaces. Position: ${u.posicao}. Delivery July 2031, direct payment plan with the developer (15% down, 60 monthly instalments). Price qualifies for Brazilian investor residency (RN 36, R$700k minimum in the North-East).`,
    pt: `${u.categoria} ${u.area ? `de ${u.area} m² ` : ""}no CSQ Vila do Mar, frente para 100 m de praia em Jardim Oceania, João Pessoa. ${suites} suítes, varanda gourmet, ${u.vagas} vagas. Posição: ${u.posicao}. Entrega jul/2031, pagamento direto com a construtora.`,
    es: `Residencia ${u.area ? `de ${u.area} m² ` : ""}en CSQ Vila do Mar, frente a 100 m de playa en Jardim Oceania, João Pessoa, Brasil. ${suites} suites, balcón gourmet, ${u.vagas} plazas de garaje. Entrega julio 2031. El precio califica para la residencia por inversión en Brasil (RN 36).`,
    de: `${u.area ? `${u.area} m² ` : ""}Residenz im CSQ Vila do Mar, direkt an 100 m Strand in Jardim Oceania, João Pessoa, Brasilien. ${suites} Suiten, Gourmet-Balkon, ${u.vagas} Stellplätze. Fertigstellung Juli 2031. Der Preis qualifiziert für die brasilianische Investorenresidenz (RN 36).`,
    fr: `Résidence ${u.area ? `de ${u.area} m² ` : ""}au CSQ Vila do Mar, face à 100 m de plage à Jardim Oceania, João Pessoa, Brésil. ${suites} suites, balcon gourmet, ${u.vagas} places de parking. Livraison juillet 2031. Le prix permet la résidence investisseur au Brésil (RN 36).`,
    it: `Residenza ${u.area ? `di ${u.area} m² ` : ""}al CSQ Vila do Mar, fronte a 100 m di spiaggia a Jardim Oceania, João Pessoa, Brasile. ${suites} suite, balcone gourmet, ${u.vagas} posti auto. Consegna luglio 2031. Il prezzo qualifica per la residenza per investitori in Brasile (RN 36).`,
  };
  return d[lang];
}

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
