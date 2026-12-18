import { z } from "zod";
import { db, schema } from "@/db";
import { notifyTeam } from "@/lib/notify";

const Lead = z.object({
  nome: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  telefone: z.string().trim().max(40).optional().default(""),
  pais: z.string().trim().max(80).optional().default(""),
  unidade: z.string().trim().max(10).optional().default(""),
  mensagem: z.string().trim().max(3000).optional().default(""),
  idioma: z.string().max(5).optional().default(""),
  pagina: z.string().max(200).optional().default(""),
});

export async function POST(req: Request) {
  const parsed = Lead.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
  const l = parsed.data;
  if (db) await db.insert(schema.leads).values({ origem: "form", nome: l.nome, email: l.email, telefone: l.telefone, pais: l.pais, idioma: l.idioma, unidade: l.unidade, mensagem: l.mensagem });
  await notifyTeam(
    `🔔 Novo lead Vila do Mar${l.unidade ? ` · unidade ${l.unidade}` : ""}`,
    `Nome: ${l.nome}\nE-mail: ${l.email}\nTelefone: ${l.telefone}\nPaís: ${l.pais}\nIdioma: ${l.idioma}\nPágina: ${l.pagina}\n\n${l.mensagem}`,
  );
  return Response.json({ ok: true });
}
