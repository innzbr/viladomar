"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { db, schema } from "@/db";
import { INVENTORY_TAG } from "@/lib/inventory";
import { checkPassword, endSession, isAdmin, startSession } from "@/lib/admin-auth";

export async function login(_: unknown, form: FormData) {
  if (!checkPassword(String(form.get("password") ?? ""))) return { error: "Senha incorreta ou painel não configurado." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/** Saves one unit row, logs each changed field and refreshes the site, the 3D model and the feeds. */
export async function saveUnit(form: FormData) {
  if (!(await isAdmin())) redirect("/admin/login");
  if (!db) throw new Error("DATABASE_URL não configurada");
  const id = String(form.get("id"));
  const [cur] = await db.select().from(schema.units).where(eq(schema.units.id, id));
  if (!cur) throw new Error("Unidade não encontrada");
  const num = (k: string) => {
    const v = String(form.get(k) ?? "").replace(/\./g, "").replace(",", ".").trim();
    return v === "" ? null : Number(v);
  };
  const next = {
    status: String(form.get("status")),
    preco: num("preco"),
    area: num("area"),
    publicar: form.get("publicar") === "on",
  };
  const changes = (Object.keys(next) as (keyof typeof next)[]).filter((k) => String(cur[k]) !== String(next[k]));
  if (!changes.length) return;
  await db.update(schema.units).set({ ...next, updatedAt: new Date() }).where(eq(schema.units.id, id));
  await db.insert(schema.unitEvents).values(
    changes.map((k) => ({ unitId: id, campo: k, antes: String(cur[k]), depois: String(next[k]), autor: "admin" })),
  );
  updateTag(INVENTORY_TAG);
}
