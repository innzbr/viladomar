import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, hasLocale, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import praia from "../../../../../public/img/praia.jpg";

export async function generateMetadata({ params }: PageProps<"/[lang]/residencia">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang);
  return { title: t.meta.residencyTitle, description: t.meta.residencyDescription, alternates: alternates(lang, "/residencia") };
}

export default async function Residency({ params }: PageProps<"/[lang]/residencia">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const g = t.guide;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: t.meta.residencyTitle,
    description: t.meta.residencyDescription,
    inLanguage: l,
    publisher: { "@type": "Organization", name: "CSQ Vila do Mar" },
  };
  return (
    <main className="pt-16">
      <JsonLd data={ld} />
      <section className="relative overflow-hidden bg-olive text-white">
        <Image src={praia} alt="" fill placeholder="blur" sizes="100vw" className="object-cover opacity-30" priority />
        <div className="container-x relative py-20">
          <h1 className="max-w-3xl text-4xl sm:text-5xl">{g.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/90">{g.intro}</p>
          <dl className="mt-10 grid max-w-3xl gap-6 sm:grid-cols-3">
            {t.residency.facts.map(([k, v]) => (
              <div key={k} className="border-t border-white/40 pt-3"><dt className="font-display text-3xl font-light">{k}</dt><dd className="text-sm text-white/85">{v}</dd></div>
            ))}
          </dl>
        </div>
      </section>
      <article className="container-x max-w-3xl py-16">
        {g.sections.map(([h, p]) => (
          <section key={h} className="mb-10">
            <h2 className="text-3xl">{h}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink/80">{p}</p>
          </section>
        ))}
        <h2 className="text-3xl">{t.nav.residency}</h2>
        <ol className="mt-6 grid gap-4">
          {t.residency.steps.map(([k, v], i) => (
            <li key={k} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3">
              <span className="font-display text-3xl font-light text-gold">{i + 1}</span>
              <div><p className="font-medium">{k}</p><p className="text-ink/75">{v}</p></div>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-sm text-ink/60">{t.residency.disclaimer}</p>
        <Link href={`/${l}#residencias`} className="mt-8 inline-flex h-12 items-center rounded-full bg-sea px-6 font-medium text-white">{g.cta}</Link>
      </article>
    </main>
  );
}
