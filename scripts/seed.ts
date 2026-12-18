/** Loads data/inventario.json into Neon. Run: npm run db:seed */
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { sql } from "drizzle-orm";
import * as schema from "../src/db/schema";
import type { Inventory } from "../src/lib/types";

const inv: Inventory = JSON.parse(readFileSync("data/inventario.json", "utf8"));
const db = drizzle(neon(process.env.DATABASE_URL!), { schema });

async function main() {
  for (const u of inv.unidades) {
    await db
      .insert(schema.units)
      .values({ id: u.id, apto: u.apto, andar: u.andar, categoria: u.categoria, tipo: u.tipo, posicao: u.posicao, frenteMar: u.frente_mar, vagas: u.vagas, box: u.box, area: u.area, preco: u.preco, status: u.status })
      .onConflictDoUpdate({ target: schema.units.id, set: { area: u.area, preco: u.preco, status: u.status, updatedAt: sql`now()` } });
  }
  for (const key of ["empreendimento", "contato", "cambio", "plano_pagamento", "tipos"] as const) {
    await db.insert(schema.settings).values({ key, value: inv[key] }).onConflictDoUpdate({ target: schema.settings.key, set: { value: inv[key] } });
  }
  console.log(`Seeded ${inv.unidades.length} units`);
}
main();
