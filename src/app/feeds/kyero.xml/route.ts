import { feedUnits, unitImages, unitDesc, esc } from "@/lib/feeds";
import { SITE_URL } from "@/lib/site";

/** Kyero v3 XML feed. The same format is accepted by many international portals and aggregators. */
export async function GET() {
  const { inv, units } = await feedUnits();
  const e = inv.empreendimento;
  const date = new Date(`${e.tabela_data}T12:00:00Z`).toISOString().slice(0, 19).replace("T", " ");
  const props = units
    .map((u) => {
      const t = inv.tipos[String(u.tipo)];
      const feats = ["Beachfront", "Sea views", "Swimming pool", "Gym", "Concierge", "Gourmet balcony", "Elevator"];
      if (t?.solario) feats.push("Solarium", "Jacuzzi");
      return `  <property>
    <id>${u.id}</id>
    <date>${date}</date>
    <ref>${u.id}</ref>
    <price>${Math.round(u.preco!)}</price>
    <currency>BRL</currency>
    <price_freq>sale</price_freq>
    <new_build>1</new_build>
    <type>${u.categoria === "Cobertura" ? "penthouse" : "apartment"}</type>
    <town>João Pessoa</town>
    <province>Paraíba</province>
    <country>Brazil</country>
    <location><latitude>${e.lat}</latitude><longitude>${e.lng}</longitude></location>
    <location_detail>Jardim Oceania</location_detail>
    <beds>${t?.suites ?? 3}</beds>
    <baths>${(t?.suites ?? 3) + 1}</baths>
    <pool>1</pool>
    ${u.area ? `<surface_area><built>${Math.round(u.area)}</built></surface_area>` : ""}
    <url><en>${SITE_URL}/en/unidades/${u.apto}</en><es>${SITE_URL}/es/unidades/${u.apto}</es><de>${SITE_URL}/de/unidades/${u.apto}</de><fr>${SITE_URL}/fr/unidades/${u.apto}</fr><it>${SITE_URL}/it/unidades/${u.apto}</it></url>
    <desc>
${(["en", "es", "de", "fr", "it", "pt"] as const).map((l) => `      <${l}>${esc(unitDesc(inv, u, l))}</${l}>`).join("\n")}
    </desc>
    <features>
${feats.map((f) => `      <feature>${f}</feature>`).join("\n")}
    </features>
    <images>
${unitImages(inv, u).map((url, i) => `      <image id="${i + 1}"><url>${url}</url></image>`).join("\n")}
    </images>
  </property>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<root>
  <kyero><feed_version>3</feed_version></kyero>
${props}
</root>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
}
