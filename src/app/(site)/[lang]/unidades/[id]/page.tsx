import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, hasLocale, locales, type Locale } from "@/lib/i18n";
import { getInventory, isAvailable, paymentPlan } from "@/lib/inventory";
import { SITE_URL, alternates } from "@/lib/site";
import { num } from "@/lib/format";
import { Price, PriceAlt } from "@/components/Price";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import seed from "../../../../../../data/inventario.json";

export async function generateStaticParams() {
  return locales.flatMap((lang) => seed.unidades.map((u) => ({ lang, id: u.apto })));
}

async function load(lang: string, id: string) {
  if (!hasLocale(lang)) return null;
  const inv = await getInventory();
  const u = inv.unidades.find((x) => x.apto === id);
  return u ? { inv, u, t: getDict(lang), l: lang as Locale } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/unidades/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  const d = await load(lang, id);
  if (!d) return {};
  const { u, t, l } = d;
  const title = `${t.categories[u.categoria]} ${u.apto} · ${t.positions[u.posicao] ?? u.posicao}${u.area ? ` · ${num(u.area, l)} m²` : ""}`;
  return {
    title,
    description: `${title}. ${t.meta.description}`,
    alternates: alternates(l, `/unidades/${u.apto}`),
    robots: isAvailable(u) ? undefined : { index: false },
    openGraph: { images: [d.inv.tipos[String(u.tipo)]?.plano ?? "/img/frente-mar.jpg"] },
  };
}

export default async function UnitPage({ params }: PageProps<"/[lang]/unidades/[id]">) {
  const { lang, id } = await params;
  const d = await load(lang, id);
  if (!d) notFound();
  const { inv, u, t, l } = d;
  const type = inv.tipos[String(u.tipo)];
  const av = isAvailable(u);
  const plan = av ? paymentPlan(inv, u.preco!) : [];
  const others = inv.unidades.filter((x) => isAvailable(x) && x.id !== u.id && x.categoria === u.categoria).slice(0, 3);
  const label: Record<string, string> = { entrada: t.unit.contract, mensais: t.unit.monthly, semestrais: t.unit.semiannual, anuais: t.unit.annual, chaves: t.unit.keys };
  const name = `${t.categories[u.categoria]} ${u.apto}`;

  const ld = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: `CSQ Vila do Mar · ${name}`,
    url: `${SITE_URL}/${l}/unidades/${u.apto}`,
    image: [`${SITE_URL}${type?.plano ?? "/img/frente-mar.jpg"}`, `${SITE_URL}/img/frente-mar.jpg`],
    about: {
      "@type": u.categoria === "Cobertura" ? "Apartment" : "Apartment",
      name,
      floorSize: u.area ? { "@type": "QuantitativeValue", value: u.area, unitCode: "MTK" } : undefined,
      numberOfBedrooms: type?.suites ?? undefined,
      address: { "@type": "PostalAddress", addressLocality: "João Pessoa", addressRegion: "PB", addressCountry: "BR" },
    },
    offers: av
      ? { "@type": "Offer", price: u.preco, priceCurrency: "BRL", availability: "https://schema.org/PreSale", url: `${SITE_URL}/${l}/unidades/${u.apto}` }
      : { "@type": "Offer", availability: "https://schema.org/SoldOut" },
  };

  return (
    <main className="pt-16">
      <JsonLd data={ld} />
      <div className="container-x py-10">
        <Link href={`/${l}#residencias`} className="text-sm text-sea underline">← {t.unit.back}</Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div>
            <p className="text-sm text-ink/60">CSQ Vila do Mar · João Pessoa</p>
            <h1 className="mt-2 text-4xl sm:text-5xl">{name}</h1>
            <p className="mt-2 text-lg text-ink/70">{t.positions[u.posicao] ?? u.posicao} · {u.andar === 0 ? t.unit.ground : `${t.unit.floor} ${u.andar}`}</p>
            {type?.plano ? (
              <div className="mt-8 grid gap-4">
                <Image src={type.plano} alt={`${t.unit.plan} · ${type.nome}`} width={1200} height={1000} sizes="(min-width:1024px) 760px, 100vw" className="w-full rounded-2xl bg-olive-soft object-contain" priority />
                {type.plano2 && <Image src={type.plano2} alt={`${t.unit.plan} · ${type.nome} (2)`} width={1200} height={1000} sizes="(min-width:1024px) 760px, 100vw" className="w-full rounded-2xl bg-olive-soft object-contain" />}
              </div>
            ) : (
              <Image src="/img/fachada-praia.jpg" alt="CSQ Vila do Mar" width={1800} height={551} className="mt-8 w-full rounded-2xl object-cover" priority />
            )}
          </div>
          <aside className="h-fit rounded-2xl bg-mist p-6 lg:sticky lg:top-24">
            <p className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${av ? "bg-gold text-ink" : "bg-ink/10"}`}>{av ? t.unit.available : t.unit.sold}</p>
            {av && (
              <>
                <Price brl={u.preco!} lang={l} className="mt-3 block font-display text-4xl font-light text-sea" />
                <p className="mt-1 text-sm text-ink/60"><PriceAlt brl={u.preco!} lang={l} /></p>
                {u.area && <p className="text-sm text-ink/60"><Price brl={u.preco! / u.area} lang={l} /> {t.unit.perSqm}</p>}
              </>
            )}
            <dl className="mt-6 grid grid-cols-2 gap-y-3 text-sm">
              {u.area && (<><dt className="text-ink/60">{t.unit.area}</dt><dd>{num(u.area, l, 2)} m²</dd></>)}
              {type?.suites && (<><dt className="text-ink/60">{t.unit.suites}</dt><dd>{type.suites}</dd></>)}
              <dt className="text-ink/60">{t.unit.parking}</dt><dd>{u.vagas}</dd>
              <dt className="text-ink/60">{t.unit.position}</dt><dd>{t.positions[u.posicao] ?? u.posicao}</dd>
            </dl>
            {av && <p className="mt-6 rounded-xl bg-olive px-4 py-3 text-sm text-white">{t.unit.residencyOk}</p>}
            <a href="#interesse" className="mt-6 flex h-12 items-center justify-center rounded-full bg-sea font-medium text-white">{t.unit.interest}</a>
          </aside>
        </div>

        {av && (
          <section className="mt-16">
            <h2 className="text-3xl">{t.unit.payment}</h2>
            <div className="mt-6 grid gap-2">
              {plan.map((p) => (
                <div key={p.k} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-ink/10">
                  <div>
                    <p className="font-medium">{p.pct}% · {p.n > 1 ? `${p.n} ${label[p.k]}` : label[p.k]}</p>
                    <div className="mt-2 h-2 rounded-full bg-mist"><div className="h-2 rounded-full bg-gold" style={{ width: `${p.pct / 0.35}%` }} /></div>
                  </div>
                  <p className="text-right"><Price brl={p.n > 1 ? p.each : p.total} lang={l} className="font-medium" />{p.n > 1 && <span className="block text-xs text-ink/60">× {p.n}</span>}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-ink/60">{t.unit.correction}</p>
          </section>
        )}

        <section id="interesse" className="mt-16 grid gap-10 rounded-2xl bg-mist p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl">{t.contact.title}</h2>
            <p className="mt-3 text-ink/70">{t.contact.lead}</p>
          </div>
          <ContactForm lang={l} t={t.contact} units={[u.apto]} unit={u.apto} whatsapp={inv.contato.whatsapp} />
        </section>

        {others.length > 0 && (
          <section className="mt-16">
            <h2 className="text-3xl">{t.unit.similar}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              {others.map((o) => (
                <li key={o.id}>
                  <Link href={`/${l}/unidades/${o.apto}`} className="block rounded-xl bg-white p-4 ring-1 ring-ink/10 hover:ring-sea">
                    <span className="font-display text-2xl font-light">{o.apto}</span>
                    <Price brl={o.preco!} lang={l} className="float-right font-medium" />
                    <p className="text-sm text-ink/70">{t.positions[o.posicao] ?? o.posicao} · {num(o.area ?? 0, l, 2)} m²</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
