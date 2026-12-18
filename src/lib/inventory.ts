import { cacheLife, cacheTag } from "next/cache";
import seed from "../../data/inventario.json";
import { db, schema } from "@/db";
import type { Inventory, Unit } from "./types";

export const INVENTORY_TAG = "inventory";

/** Single source of truth for the site, the 3D model, the concierge and the portal feeds. */
export async function getInventory(): Promise<Inventory> {
  "use cache";
  cacheLife("hours");
  cacheTag(INVENTORY_TAG);
  const base = seed as unknown as Inventory;
  if (!db) return base;
  const [rows, settings] = await Promise.all([db.select().from(schema.units), db.select().from(schema.settings)]);
  const s = Object.fromEntries(settings.map((r) => [r.key, r.value])) as Partial<Inventory>;
  const unidades: Unit[] = rows
    .map((r) => ({
      id: r.id,
      apto: r.apto,
      andar: r.andar,
      categoria: r.categoria as Unit["categoria"],
      tipo: r.tipo,
      posicao: r.posicao,
      frente_mar: r.frenteMar,
      vagas: r.vagas,
      box: r.box ?? "",
      area: r.area,
      preco: r.preco,
      status: r.status as Unit["status"],
    }))
    .sort((a, b) => a.apto.localeCompare(b.apto));
  return { ...base, ...s, unidades: unidades.length ? unidades : base.unidades };
}

export const isAvailable = (u: Unit) => u.status === "disponivel" && u.preco != null;
export const unitSlug = (u: Unit) => u.apto;

export function summary(inv: Inventory) {
  const av = inv.unidades.filter(isAvailable);
  const prices = av.map((u) => u.preco!);
  const areas = inv.unidades.map((u) => u.area).filter((a): a is number => a != null);
  return {
    available: av.length,
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    minArea: Math.floor(Math.min(...areas)),
    maxArea: Math.ceil(Math.max(...areas)),
  };
}

export function paymentPlan(inv: Inventory, price: number) {
  return inv.plano_pagamento.map((p) => ({ ...p, total: (price * p.pct) / 100, each: (price * p.pct) / 100 / p.n }));
}
