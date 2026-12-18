import { pgTable, text, integer, boolean, numeric, timestamp, jsonb, serial } from "drizzle-orm/pg-core";

/** One row per residence. The site, the 3D model and every portal feed read from here. */
export const units = pgTable("units", {
  id: text("id").primaryKey(), // VM-306
  apto: text("apto").notNull(),
  andar: integer("andar").notNull(),
  categoria: text("categoria").notNull(),
  tipo: integer("tipo").notNull(),
  posicao: text("posicao").notNull(),
  frenteMar: boolean("frente_mar").notNull().default(false),
  vagas: integer("vagas").notNull().default(0),
  box: text("box"),
  area: numeric("area", { mode: "number" }),
  preco: numeric("preco", { mode: "number" }),
  status: text("status").notNull().default("disponivel"),
  publicar: boolean("publicar").notNull().default(true), // send to portals
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Price/status history, for audit and for portals that want change dates. */
export const unitEvents = pgTable("unit_events", {
  id: serial("id").primaryKey(),
  unitId: text("unit_id").notNull(),
  campo: text("campo").notNull(),
  antes: text("antes"),
  depois: text("depois"),
  autor: text("autor"),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

/** Key/value settings: exchange rates, contact, project facts, unit types, payment plan. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  origem: text("origem").notNull(), // form | chat
  nome: text("nome"),
  email: text("email"),
  telefone: text("telefone"),
  pais: text("pais"),
  idioma: text("idioma"),
  unidade: text("unidade"),
  mensagem: text("mensagem"),
  conversa: jsonb("conversa"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
