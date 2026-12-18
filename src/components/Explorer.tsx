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
  loading: () => <div className="grid h-full place-items-center text-sm text-ink/60">3D…</div>,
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
    `h-11 rounded-full px-4 text-sm transition ${on ? "bg-sea text-white" : "bg-white text-ink ring-1 ring-ink/15 hover:ring-ink/40"}`;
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
            {l} <span className="opacity-60">{counts(k)}</span>
          </button>
        ))}
        <button className={chip(front)} aria-pressed={front} onClick={() => setFront(!front)}>{e.oceanfront}</button>
        <label className="ml-auto flex items-center gap-2 text-sm">
          <span className="text-ink/60">{e.sort}</span>
          <select id="sort" className="h-11 rounded-full bg-white px-3 text-base ring-1 ring-ink/15" value={sort} onChange={(ev) => setSort(ev.target.value as Sort)}>
            <option value="priceAsc">{e.priceAsc}</option>
            <option value="priceDesc">{e.priceDesc}</option>
            <option value="areaDesc">{e.areaDesc}</option>
          </select>
        </label>
      </div>

      <div id="maquete" className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="relative h-[440px] overflow-hidden rounded-2xl bg-mist ring-1 ring-ink/10 sm:h-[560px]">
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
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-sea" />{e.legendSelected}</span>
          </div>
          <p className="pointer-events-none absolute bottom-3 left-3 right-3 text-xs text-ink/60">{e.modelHint}</p>
        </div>
        <aside className="rounded-2xl bg-white p-5 ring-1 ring-ink/10" aria-live="polite">
          {sel ? <UnitPanel u={sel} inv={inv} lang={lang} t={t} /> : <p className="text-sm text-ink/70">{e.modelHint}</p>}
        </aside>
      </div>

      <h3 className="mt-12 text-2xl">{e.list} · {list.length}</h3>
      {list.length === 0 ? (
        <p className="mt-4 text-ink/70">{e.none}</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((u) => (
            <li key={u.id}>
              <button
                onClick={() => {
                  setSelected(u.id);
                  document.getElementById("maquete")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={`w-full rounded-xl bg-white p-4 text-left ring-1 transition hover:ring-sea ${selected === u.id ? "ring-2 ring-sea" : "ring-ink/10"}`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-2xl font-light">{u.apto}</span>
                  <Price brl={u.preco!} lang={lang} className="font-medium" />
                </div>
                <p className="mt-1 text-sm text-ink/70">
                  {t.categories[u.categoria]} · {t.positions[u.posicao] ?? u.posicao}
                </p>
                <p className="mt-1 text-sm text-ink/70">
                  {num(u.area ?? 0, lang, 2)} m² · {u.andar === 0 ? t.unit.ground : `${t.unit.floor} ${u.andar}`}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function UnitPanel({ u, inv, lang, t }: { u: Unit; inv: Inventory; lang: Locale; t: Dict }) {
  const type = inv.tipos[String(u.tipo)];
  return (
    <div>
      <p className="text-xs uppercase text-ink/50">{t.categories[u.categoria]}</p>
      <p className="font-display text-4xl font-light">{u.apto}</p>
      {u.preco && <Price brl={u.preco} lang={lang} className="mt-1 block text-xl font-medium text-sea" />}
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <dt className="text-ink/60">{t.unit.area}</dt>
        <dd>{num(u.area ?? 0, lang, 2)} m²</dd>
        <dt className="text-ink/60">{t.unit.position}</dt>
        <dd>{t.positions[u.posicao] ?? u.posicao}</dd>
        <dt className="text-ink/60">{t.unit.floor}</dt>
        <dd>{u.andar === 0 ? t.unit.ground : u.andar}</dd>
        {type?.suites && (
          <>
            <dt className="text-ink/60">{t.unit.suites}</dt>
            <dd>{type.suites}</dd>
          </>
        )}
        <dt className="text-ink/60">{t.unit.parking}</dt>
        <dd>{u.vagas}</dd>
      </dl>
      {type?.plano && (
        <Image src={type.plano} alt={`${t.unit.plan} ${type.nome}`} width={600} height={500} className="mt-4 h-40 w-full rounded-lg object-contain bg-olive-soft" />
      )}
      <Link href={`/${lang}/unidades/${u.apto}`} className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-sea text-sm font-medium text-white">
        {t.unit.view}
      </Link>
    </div>
  );
}
