import Image from "next/image";
import Link from "next/link";
import { getDict, hasLocale, type Locale } from "@/lib/i18n";
import { getInventory, summary } from "@/lib/inventory";
import { SITE_URL } from "@/lib/site";
import { num } from "@/lib/format";
import { Price } from "@/components/Price";
import { Explorer } from "@/components/Explorer";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import hero from "../../../../public/img/frente-mar.jpg";
import aereo from "../../../../public/img/aereo-lazer.jpg";
import deck from "../../../../public/img/deck-piscina.jpg";
import raia from "../../../../public/img/piscina-raia.jpg";
import lazer from "../../../../public/img/lazer-aereo.jpg";
import praia from "../../../../public/img/praia.jpg";
import mapa from "../../../../public/img/localizacao.jpg";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const inv = await getInventory();
  const s = summary(inv);

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "ApartmentComplex",
      name: "CSQ Vila do Mar",
      description: t.meta.description,
      url: `${SITE_URL}/${l}`,
      image: `${SITE_URL}/img/frente-mar.jpg`,
      numberOfAccommodationUnits: inv.empreendimento.total_unidades,
      numberOfAvailableAccommodationUnits: s.available,
      address: { "@type": "PostalAddress", streetAddress: "Av. Argemiro de Figueiredo", addressLocality: "João Pessoa", addressRegion: "PB", addressCountry: "BR" },
      geo: { "@type": "GeoCoordinates", latitude: inv.empreendimento.lat, longitude: inv.empreendimento.lng },
      amenityFeature: t.project.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
      offers: { "@type": "AggregateOffer", priceCurrency: "BRL", lowPrice: s.minPrice, highPrice: s.maxPrice, offerCount: s.available },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: t.faq.items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];

  return (
    <main>
      <JsonLd data={ld} />
      {/* Hero: the photo does the talking; one line and one action */}
      <section className="relative flex min-h-[88svh] items-end overflow-hidden bg-sea-deep text-white">
        <Image src={hero} alt="CSQ Vila do Mar" priority placeholder="blur" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-sea-deep/80 to-transparent" />
        <div className="container-x relative flex flex-wrap items-end justify-between gap-6 pb-10 pt-32">
          <h1 className="max-w-2xl text-4xl drop-shadow-sm sm:text-6xl">{t.hero.title}</h1>
          <Link href="#residencias" className="inline-flex h-12 items-center rounded-full bg-gold px-6 font-medium text-ink">{t.hero.cta}</Link>
        </div>
      </section>

      {/* Key facts */}
      <section className="bg-sea-deep text-white">
        <div className="container-x grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-end">
          <div>
            <p className="text-sm text-white/70">{t.hero.kicker}</p>
            <p className="mt-3 max-w-xl text-lg text-white/85">{t.hero.lead}</p>
            <Link href="#contato" className="mt-6 inline-flex h-12 items-center rounded-full px-6 ring-1 ring-white/60">{t.hero.cta2}</Link>
          </div>
          <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div><dt className="text-sm text-white/70">{t.stats.available}</dt><dd className="font-display text-2xl font-light sm:text-3xl">{s.available}</dd></div>
            <div><dt className="text-sm text-white/70">{t.stats.from}</dt><dd className="font-display text-2xl font-light sm:text-3xl"><Price brl={s.minPrice} lang={l} compact /></dd></div>
            <div><dt className="text-sm text-white/70">{t.stats.sizes}</dt><dd className="font-display text-2xl font-light sm:text-3xl">{s.minArea}–{s.maxArea} m²</dd></div>
            <div><dt className="text-sm text-white/70">{t.stats.beach}</dt><dd className="font-display text-2xl font-light sm:text-3xl">{inv.empreendimento.frente_praia_m} m</dd></div>
          </dl>
        </div>
      </section>

      {/* Inventory + 3D */}
      <section id="residencias" className="bg-mist py-20">
        <div className="container-x">
          <h2 className="text-4xl sm:text-5xl">{t.explorer.title}</h2>
          <p className="mt-3 max-w-2xl text-ink/70">{t.explorer.lead}</p>
          <div className="mt-8">
            <Explorer inv={inv} lang={l} t={t} />
          </div>
        </div>
      </section>

      {/* Project */}
      <section id="projeto" className="py-20">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl sm:text-5xl">{t.project.title}</h2>
            <p className="mt-5 text-lg text-ink/75">{t.project.lead}</p>
            <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
              {t.project.credits.map(([k, v]) => (
                <div key={k}><dt className="text-ink/55">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </div>
          <Image src={aereo} alt={t.project.title} placeholder="blur" sizes="(min-width:1024px) 600px, 100vw" className="h-full max-h-[520px] w-full rounded-2xl object-cover" />
        </div>
        <div className="container-x mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
          {[deck, raia, lazer, praia].map((img, i) => (
            <Image key={i} src={img} alt="" placeholder="blur" sizes="(min-width:768px) 45vw, 85vw" className="h-72 w-[85%] flex-none snap-start rounded-2xl object-cover md:w-[45%]" />
          ))}
        </div>
      </section>

      <section className="bg-sea py-20 text-white">
        <div className="container-x grid gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-3xl sm:text-4xl">{t.project.amenitiesTitle}</h2>
            <ul className="mt-6 grid gap-3">
              {t.project.amenities.map((a) => <li key={a} className="border-b border-white/15 pb-3">{a}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl sm:text-4xl">{t.project.techTitle}</h2>
            <ul className="mt-6 grid gap-3">
              {t.project.tech.map((a) => <li key={a} className="border-b border-white/15 pb-3">{a}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* Location */}
      <section id="localizacao" className="py-20">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <Image src={mapa} alt={t.location.title} placeholder="blur" sizes="(min-width:1024px) 600px, 100vw" className="w-full rounded-2xl" />
          <div>
            <h2 className="text-4xl sm:text-5xl">{t.location.title}</h2>
            <p className="mt-5 text-lg text-ink/75">{t.location.lead}</p>
            <dl className="mt-8 grid gap-5">
              {t.location.points.map(([k, v]) => (
                <div key={k}><dt className="font-medium">{k}</dt><dd className="text-ink/70">{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Residency */}
      <section className="bg-olive py-20 text-white">
        <div className="container-x">
          <h2 className="max-w-3xl text-4xl sm:text-5xl">{t.residency.title}</h2>
          <p className="mt-5 max-w-3xl text-lg text-white/90">{t.residency.lead}</p>
          <dl className="mt-10 grid gap-6 sm:grid-cols-3">
            {t.residency.facts.map(([k, v]) => (
              <div key={k} className="border-t border-white/30 pt-4"><dt className="font-display text-4xl font-light">{k}</dt><dd className="mt-1 text-white/85">{v}</dd></div>
            ))}
          </dl>
          <ol className="mt-12 grid gap-6 md:grid-cols-4">
            {t.residency.steps.map(([k, v], i) => (
              <li key={k} className="rounded-2xl bg-white/10 p-5">
                <span className="font-display text-2xl font-light text-gold">{i + 1}</span>
                <p className="mt-2 font-medium">{k}</p>
                <p className="mt-1 text-sm text-white/85">{v}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link href={`/${l}/residencia`} className="inline-flex h-12 items-center rounded-full bg-white px-6 font-medium text-ink">{t.residency.more}</Link>
            <p className="text-sm text-white/75">{t.residency.disclaimer}</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="container-x max-w-3xl">
          <h2 className="text-4xl">{t.faq.title}</h2>
          <div className="mt-8 divide-y divide-ink/10">
            {t.faq.items.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="cursor-pointer list-none text-lg font-medium">{q}</summary>
                <p className="mt-2 text-ink/75">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contato" className="bg-mist py-20">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl sm:text-5xl">{t.contact.title}</h2>
            <p className="mt-5 text-lg text-ink/75">{t.contact.lead}</p>
            <p className="mt-6 text-sm text-ink/60">{num(s.available, l)} {t.stats.available}</p>
          </div>
          <ContactForm lang={l} t={t.contact} units={inv.unidades.filter((u) => u.status === "disponivel").map((u) => u.apto)} whatsapp={inv.contato.whatsapp} />
        </div>
      </section>
    </main>
  );
}
