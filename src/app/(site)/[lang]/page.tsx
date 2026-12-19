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
import { dream } from "@/lib/dream";
import hero from "../../../../public/img/book/mar-fachada.jpg";
import drone from "../../../../public/img/book/areia-mar-drone.jpg";
import s1 from "../../../../public/img/book/praia-guardasois.jpg";
import s2 from "../../../../public/img/book/piscina-borda.jpg";
import s3 from "../../../../public/img/book/jardim-praia.jpg";
import s4 from "../../../../public/img/book/cabanas-piscina.jpg";
import s5 from "../../../../public/img/book/fachada-noite.jpg";
import r1 from "../../../../public/img/book/lobby.jpg";
import r2 from "../../../../public/img/book/lounge.jpg";
import r3 from "../../../../public/img/book/salao-festas.jpg";
import r4 from "../../../../public/img/book/bar.jpg";
import r5 from "../../../../public/img/book/academia.jpg";
import r6 from "../../../../public/img/book/pergola.jpg";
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
  const dr = dream[l];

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

  const check = (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  );
  const stats: [string, React.ReactNode][] = [
    [t.stats.available, s.available],
    [t.stats.from, <Price key="p" brl={s.minPrice} lang={l} compact />],
    [t.stats.sizes, `${s.minArea}–${s.maxArea} m²`],
    [t.stats.beach, `${inv.empreendimento.frente_praia_m} m`],
  ];

  return (
    <main>
      <JsonLd data={ld} />

      {/* Hero: photo, one line, one action */}
      <section className="relative flex min-h-[88svh] items-end overflow-hidden bg-ink text-white">
        <Image src={hero} alt="CSQ Vila do Mar" priority placeholder="blur" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />
        <div className="container-x relative pb-12 pt-32">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-ink/40 py-1.5 pl-1.5 pr-4 text-sm backdrop-blur">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-gold text-ink">{check}</span>
            {t.residency.title}
          </span>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <h1 className="max-w-3xl text-[42px] sm:text-7xl">{t.hero.title}</h1>
            <Link href="#residencias" className="btn btn-gold">{t.hero.cta}</Link>
          </div>
        </div>
      </section>

      {/* Dream: pé na areia */}
      <section className="relative isolate overflow-hidden">
        <Image src={drone} alt="" placeholder="blur" fill sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-cloud/70 via-cloud/20 to-transparent" />
        <div className="container-x flex min-h-[80svh] flex-col items-center justify-start pt-24 text-center lg:pt-32">
          <p className="eyebrow">{dr.kicker}</p>
          <h2 className="mt-4 max-w-4xl text-5xl sm:text-7xl lg:text-8xl">{dr.title}</h2>
          <p className="mt-6 max-w-2xl text-lg text-ink/80 sm:text-xl">{dr.lead}</p>
        </div>
      </section>

      <section aria-label={dr.kicker} className="relative bg-ink">
        {([s1, s2, s3, s4, s5] as const).map((img, i) => (
          <figure key={i} className="sticky top-0 h-[100svh] overflow-hidden">
            <Image src={img} alt={dr.slides[i][0]} placeholder="blur" fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
            <figcaption className="container-x absolute inset-x-0 bottom-0 pb-[calc(5rem+env(safe-area-inset-bottom))] text-white lg:pb-16">
              <span className="text-sm font-medium text-gold-bright">{String(i + 1).padStart(2, "0")} / 05</span>
              <p className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-6xl">{dr.slides[i][0]}</p>
              <p className="mt-3 max-w-xl text-lg text-white/80">{dr.slides[i][1]}</p>
            </figcaption>
          </figure>
        ))}
      </section>

      <section className="bg-cloud py-20 lg:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="eyebrow">Priscilla Matos</p>
              <h2 className="mt-3 text-4xl sm:text-6xl">{dr.interiorsTitle}</h2>
            </div>
            <p className="text-lg text-muted">{dr.interiorsLead}</p>
          </div>
        </div>
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 lg:px-[max(40px,calc((100vw-1200px)/2))]">
          {([r1, r2, r3, r4, r5, r6] as const).map((img, i) => (
            <figure key={i} className="relative aspect-[4/5] w-[78%] flex-none snap-start overflow-hidden rounded-3xl sm:aspect-[4/3] sm:w-[46%] lg:w-[38%]">
              <Image src={img} alt={dr.rooms[i]} placeholder="blur" fill sizes="(min-width:1024px) 38vw, 78vw" className="object-cover transition duration-700 hover:scale-105" />
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-white/90 px-4 py-1.5 text-sm font-medium text-ink backdrop-blur">{dr.rooms[i]}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Key facts */}
      <section className="band-ocean text-white">
        <div className="container-x grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center">
          <div>
            <p className="eyebrow">{t.hero.kicker}</p>
            <p className="mt-4 max-w-xl text-lg text-white/75">{t.hero.lead}</p>
            <Link href="#contato" className="btn btn-line mt-6 text-white">{t.hero.cta2}</Link>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/15 sm:grid-cols-4">
            {stats.map(([k, v]) => (
              <div key={k} className="bg-ink/55 p-5 backdrop-blur lg:p-6">
                <dd className="font-display text-[22px] font-medium tracking-tight text-gold-grad sm:text-4xl">{v}</dd>
                <dt className="mt-2 text-sm text-white/60">{k}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Inventory + 3D */}
      <section id="residencias" className="bg-cloud py-20 lg:py-28">
        <div className="container-x">
          <p className="eyebrow">{t.nav.residences}</p>
          <h2 className="mt-3 text-4xl sm:text-6xl">{t.explorer.title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">{t.explorer.lead}</p>
          <div className="mt-10">
            <Explorer inv={inv} lang={l} t={t} />
          </div>
        </div>
      </section>

      {/* Project */}
      <section id="projeto" className="py-20 lg:py-28">
        <div className="container-x">
          <p className="eyebrow">{t.nav.project}</p>
          <div className="mt-3 grid gap-10 lg:grid-cols-2 lg:items-end">
            <h2 className="text-4xl sm:text-6xl">{t.project.title}</h2>
            <p className="text-lg text-muted">{t.project.lead}</p>
          </div>
          <div className="card mt-10 grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <dl className="grid auto-rows-fr grid-cols-2 gap-px bg-line">
              {t.project.credits.map(([k, v]) => (
                <div key={k} className="flex flex-col justify-center bg-white p-6 lg:p-8">
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="mt-1 text-lg font-medium tracking-tight">{v}</dd>
                </div>
              ))}
            </dl>
            <Image src={aereo} alt={t.project.title} placeholder="blur" sizes="(min-width:1024px) 680px, 100vw" className="h-full max-h-[460px] w-full object-cover" />
          </div>
          <div className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
            {[deck, raia, lazer, praia].map((img, i) => (
              <Image key={i} src={img} alt="" placeholder="blur" sizes="(min-width:768px) 40vw, 85vw" className="h-72 w-[85%] flex-none snap-start rounded-3xl object-cover md:w-[40%]" />
            ))}
          </div>
        </div>
      </section>

      {/* Amenities + technology */}
      <section className="bg-mist py-20 lg:py-28">
        <div className="container-x grid gap-4 md:grid-cols-2">
          {([
            [t.project.amenitiesTitle, t.project.amenities],
            [t.project.techTitle, t.project.tech],
          ] as [string, string[]][]).map(([title, items]) => (
            <div key={title} className="card p-6 sm:p-10">
              <h2 className="text-3xl sm:text-4xl">{title}</h2>
              <ul className="mt-8 grid gap-4">
                {items.map((a) => (
                  <li key={a} className="flex items-start gap-3"><span className="tick mt-0.5">{check}</span><span>{a}</span></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Location */}
      <section id="localizacao" className="py-20 lg:py-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Image src={mapa} alt={t.location.title} placeholder="blur" sizes="(min-width:1024px) 600px, 100vw" className="w-full rounded-3xl border border-line" />
          <div>
            <p className="eyebrow">{t.nav.location}</p>
            <h2 className="mt-3 text-4xl sm:text-6xl">{t.location.title}</h2>
            <p className="mt-5 text-lg text-muted">{t.location.lead}</p>
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {t.location.points.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-medium">{k}</dt><dd className="text-muted">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Residency */}
      <section className="band-ocean py-20 text-white lg:py-28">
        <div className="container-x">
          <p className="eyebrow">{t.nav.residency}</p>
          <h2 className="mt-3 max-w-3xl text-4xl sm:text-6xl">{t.residency.title}</h2>
          <p className="mt-5 max-w-3xl text-lg text-white/70">{t.residency.lead}</p>
          <dl className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-white/15 sm:grid-cols-3">
            {t.residency.facts.map(([k, v]) => (
              <div key={k} className="bg-ink/55 p-6 backdrop-blur lg:p-8">
                <dt className="font-display text-4xl font-medium tracking-tight text-gold-grad sm:text-5xl">{k}</dt>
                <dd className="mt-2 text-white/70">{v}</dd>
              </div>
            ))}
          </dl>
          <ol className="mt-4 grid gap-4 md:grid-cols-4">
            {t.residency.steps.map(([k, v], i) => (
              <li key={k} className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-sm font-medium text-gold">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-5 text-lg font-medium tracking-tight">{k}</p>
                <p className="mt-2 text-sm text-white/65">{v}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link href={`/${l}/residencia`} className="btn btn-light">{t.residency.more}</Link>
            <p className="text-sm text-white/55">{t.residency.disclaimer}</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 lg:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-3 text-4xl sm:text-5xl">{t.faq.title}</h2>
          </div>
          <div className="grid gap-3">
            {t.faq.items.map(([q, a]) => (
              <details key={q} className="card group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium tracking-tight">
                  {q}
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-mist text-xl leading-none transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contato" className="bg-mist py-20 lg:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">{t.nav.contact}</p>
            <h2 className="mt-3 text-4xl sm:text-6xl">{t.contact.title}</h2>
            <p className="mt-5 text-lg text-muted">{t.contact.lead}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-line">
              <span className="h-2 w-2 rounded-full bg-lagoon" />{num(s.available, l)} {t.stats.available}
            </p>
          </div>
          <div className="card p-6 sm:p-8">
            <ContactForm lang={l} t={t.contact} units={inv.unidades.filter((u) => u.status === "disponivel").map((u) => u.apto)} whatsapp={inv.contato.whatsapp} />
          </div>
        </div>
      </section>
    </main>
  );
}
