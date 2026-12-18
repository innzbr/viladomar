import { feedUnits, unitImages, unitTitle, unitDesc } from "@/lib/feeds";
import { SITE_URL } from "@/lib/site";

/** Neutral JSON feed for portals with an import API (JamesEdition, ListGlobally, partners, CRM). */
export async function GET() {
  const { inv, units } = await feedUnits();
  const { USD, EUR } = inv.cambio;
  const body = {
    development: { ...inv.empreendimento, url: SITE_URL },
    exchange: inv.cambio,
    payment_plan: inv.plano_pagamento,
    count: units.length,
    listings: units.map((u) => ({
      id: u.id,
      unit: u.apto,
      floor: u.andar,
      category: u.categoria,
      type: u.tipo,
      position: u.posicao,
      beachfront_row: u.frente_mar,
      area_m2: u.area,
      bedrooms: inv.tipos[String(u.tipo)]?.suites ?? 3,
      parking: u.vagas,
      price: { BRL: u.preco, USD: Math.round(u.preco! / USD), EUR: Math.round(u.preco! / EUR) },
      status: u.status,
      title: { en: unitTitle(u, "en"), pt: unitTitle(u, "pt"), es: unitTitle(u, "es"), de: unitTitle(u, "de"), fr: unitTitle(u, "fr"), it: unitTitle(u, "it") },
      description: { en: unitDesc(inv, u, "en"), pt: unitDesc(inv, u, "pt"), es: unitDesc(inv, u, "es"), de: unitDesc(inv, u, "de"), fr: unitDesc(inv, u, "fr"), it: unitDesc(inv, u, "it") },
      url: `${SITE_URL}/en/unidades/${u.apto}`,
      images: unitImages(inv, u),
    })),
  };
  return Response.json(body);
}
