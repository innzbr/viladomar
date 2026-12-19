"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import type { Inventory, Unit } from "@/lib/types";
import { Price } from "./Price";
import { num } from "@/lib/format";

const Model3D = dynamic(() => import("./Model3D"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-muted">3D…</div>,
});

type Cat = "all" | "Apartamento" | "Garden" | "Cobertura";
type Sort = "priceAsc" | "priceDesc" | "areaDesc";

export function Explorer({ inv, lang, t }: { inv: Inventory; lang: Locale; t: Dict }) {
  const [cat, setCat] = useState<Cat>("all");
  const [front, setFront] = useState(false);
  const [sort, setSort] = useState<Sort>("priceAsc");
  // Open with the most accessible oceanfront residence selected, so the panel is never empty.
  const [selected, setSelected] = useState<string | null>(
    () =>
      inv.unidades
        .filter((u) => u.status === "disponivel" && u.preco && u.frente_mar)
        .sort((a, b) => a.preco! - b.preco!)[0]?.id ?? null,
  );
  const e = t.explorer;

  const available = useMemo(() => inv.unidades.filter((u) => u.status === "disponivel" && u.preco), [inv]);
  const list = useMemo(() => {
    const l = available.filter((u) => (cat === "all" || u.categoria === cat) && (!front || u.frente_mar));
    const by: Record<Sort, (a: Unit, b: Unit) => number> = {
      priceAsc: (a, b) => a.preco! - b.preco!,
      priceDesc: (a, b) => b.preco! - a.preco!,
      areaDesc: (a, b) => (b.area ?? 0) - (a.area ?? 0),
    };
    return [...l].sort(by[sort]);
  }, [available, cat, front, sort]);
  const highlight = useMemo(() => new Set(list.map((u) => u.id)), [list]);
  const sel = inv.unidades.find((u) => u.id === selected) ?? null;

  const chip = (on: boolean) =>
    `h-11 rounded-full px-5 text-sm font-medium transition ${on ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-line hover:ring-ink/30"}`;
  const counts = (c: Cat) => available.filter((u) => c === "all" || u.categoria === c).length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={e.title}>
        {(
          [
            ["all", e.all],
            ["Apartamento", e.apartment],
            ["Garden", e.garden],
            ["Cobertura", e.penthouse],
          ] as [Cat, string][]
        ).map(([k, l]) => (
          <button key={k} className={chip(cat === k)} aria-pressed={cat === k} onClick={() => setCat(k)}>
            {l} <span className="ml-1 opacity-50">{counts(k)}</span>
          </button>
        ))}
        <button className={chip(front)} aria-pressed={front} onClick={() => setFront(!front)}>{e.oceanfront}</button>
        <label className="ml-auto flex items-center gap-2 text-sm">
          <span className="text-muted">{e.sort}</span>
          <select id="sort" className="h-11 rounded-full bg-white px-4 text-base ring-1 ring-line" value={sort} onChange={(ev) => setSort(ev.target.value as Sort)}>
            <option value="priceAsc">{e.priceAsc}</option>
            <option value="priceDesc">{e.priceDesc}</option>
            <option value="areaDesc">{e.areaDesc}</option>
          </select>
        </label>
      </div>

      <div id="maquete" className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="card relative h-[440px] overflow-hidden !bg-mist sm:h-[560px]">
          <Model3D
            units={inv.unidades}
            highlight={highlight}
            selected={selected}
            onSelect={setSelected}
            labels={{ available: e.legendAvailable, sold: e.legendSold, sea: e.sea }}
          />
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-3 rounded-full bg-white/85 px-3 py-1.5 text-xs backdrop-blur">
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-gold" />{e.legendAvailable}</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-[#e8ebe9] ring-1 ring-ink/20" />{e.legendSold}</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-lagoon" />{e.legendSelected}</span>
          </div>
          <p className="pointer-events-none absolute bottom-3 left-3 right-3 text-xs text-muted">{e.modelHint}</p>
        </div>
        <aside className="card p-6" aria-live="polite">
          {sel ? <UnitPanel u={sel} inv={inv} lang={lang} t={t} /> : <p className="text-sm text-ink/70">{e.modelHint}</p>}
        </aside>
      </div>

      <h3 className="mt-14 text-2xl sm:text-3xl">{e.list} <span className="text-muted">· {list.length}</span></h3>
      {list.length === 0 ? (
        <p className="mt-4 text-ink/70">{e.none}</p>
      ) : (
        <div className="card mt-5 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="hidden bg-mist text-xs font-medium uppercase tracking-wider text-muted md:table-header-group">
              <tr>
                <th className="px-6 py-4 font-medium">{t.unit.unit}</th>
                <th className="px-4 py-4 font-medium">{t.unit.position}</th>
                <th className="px-4 py-4 font-medium">{t.unit.floor}</th>
                <th className="px-4 py-4 text-right font-medium">{t.unit.area}</th>
                <th className="px-4 py-4 text-right font-medium">{t.unit.price}</th>
                <th className="hidden px-4 py-4 text-right font-medium lg:table-cell">{t.unit.price} {t.unit.perSqm}</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((u) => (
                <tr
                  key={u.id}
                  onClick={() => {
                    setSelected(u.id);
                    document.getElementById("maquete")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-5 py-4 transition hover:bg-cloud md:table-row md:p-0 ${selected === u.id ? "bg-lagoon-soft/70" : ""}`}
                >
                  <td className="md:px-6 md:py-4">
                    <span className="text-lg font-medium tracking-tight">{u.apto}</span>
                    <span className="ml-2 rounded-full bg-mist px-2.5 py-1 text-xs text-muted">{t.categories[u.categoria]}</span>
                  </td>
                  <td className="col-start-1 row-start-2 text-muted md:px-4 md:py-4 md:text-ink">
                    {t.positions[u.posicao] ?? u.posicao}
                    {u.frente_mar && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" aria-hidden />}
                  </td>
                  <td className="hidden md:table-cell md:px-4 md:py-4">{u.andar === 0 ? t.unit.ground : u.andar}</td>
                  <td className="col-start-1 row-start-3 text-muted md:px-4 md:py-4 md:text-right md:text-ink">
                    {u.area ? `${num(u.area, lang, 2)} m²` : "–"}<span className="md:hidden"> · {u.andar === 0 ? t.unit.ground : `${t.unit.floor} ${u.andar}`}</span>
                  </td>
                  <td className="col-start-2 row-start-1 text-right md:px-4 md:py-4">
                    <Price brl={u.preco!} lang={lang} className="font-medium" />
                  </td>
                  <td className="hidden text-right text-muted lg:table-cell lg:px-4 lg:py-4">
                    {u.area ? <Price brl={u.preco! / u.area} lang={lang} /> : "–"}
                  </td>
                  <td className="col-start-2 row-span-2 row-start-2 self-end text-right md:px-6 md:py-4">
                    <Link href={`/${lang}/unidades/${u.apto}`} onClick={(ev) => ev.stopPropagation()} className="inline-grid h-9 w-9 place-items-center rounded-full bg-ink text-white" aria-label={`${t.unit.view} ${u.apto}`}>
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M7 17L17 7M9 7h8v8" /></svg>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function UnitPanel({ u, inv, lang, t }: { u: Unit; inv: Inventory; lang: Locale; t: Dict }) {
  const type = inv.tipos[String(u.tipo)];
  return (
    <div>
      <p className="eyebrow">{t.categories[u.categoria]}</p>
      <p className="mt-1 font-display text-5xl font-medium tracking-tight">{u.apto}</p>
      {u.preco && <Price brl={u.preco} lang={lang} className="mt-2 block text-2xl font-medium tracking-tight" />}
      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line pt-5 text-sm">
        <dt className="text-muted">{t.unit.area}</dt>
        <dd>{u.area ? `${num(u.area, lang, 2)} m²` : "–"}</dd>
        <dt className="text-muted">{t.unit.position}</dt>
        <dd>{t.positions[u.posicao] ?? u.posicao}</dd>
        <dt className="text-muted">{t.unit.floor}</dt>
        <dd>{u.andar === 0 ? t.unit.ground : u.andar}</dd>
        {type?.suites && (
          <>
            <dt className="text-muted">{t.unit.suites}</dt>
            <dd>{type.suites}</dd>
          </>
        )}
        <dt className="text-muted">{t.unit.parking}</dt>
        <dd>{u.vagas}</dd>
      </dl>
      {type?.plano && (
        <Image src={type.plano} alt={`${t.unit.plan} ${type.nome}`} width={600} height={500} className="mt-5 h-56 w-full rounded-2xl bg-mist object-contain p-2" />
      )}
      <Link href={`/${lang}/unidades/${u.apto}`} className="btn btn-dark mt-5 w-full">
        {t.unit.view}
      </Link>
    </div>
  );
}
