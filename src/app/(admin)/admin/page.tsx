import { Suspense } from "react";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { isAdmin } from "@/lib/admin-auth";
import { logout, saveUnit } from "./actions";

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-8">Carregando…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  if (!(await isAdmin())) redirect("/admin/login");
  if (!db)
    return (
      <main className="p-8">
        <h1 className="text-xl">Banco não configurado</h1>
        <p className="mt-2 text-sm">
          Defina DATABASE_URL (Neon) e rode <code>npm run db:push</code> e <code>npm run db:seed</code>. Até lá o site
          usa data/inventario.json.
        </p>
      </main>
    );
  const [units, leads] = await Promise.all([
    db.select().from(schema.units).orderBy(schema.units.apto),
    db.select().from(schema.leads).orderBy(desc(schema.leads.createdAt)).limit(50),
  ]);
  const disp = units.filter((u) => u.status === "disponivel").length;
  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-medium">Inventário Vila do Mar</h1>
        <span className="text-sm text-ink/60">
          {disp} disponíveis de {units.length}
        </span>
        <nav className="ml-auto flex gap-3 text-sm">
          <a className="underline" href="/feeds/kyero.xml" target="_blank">
            Feed XML
          </a>
          <a className="underline" href="/feeds/inventario.json" target="_blank">
            Feed JSON
          </a>
          <form action={logout}>
            <button className="underline">Sair</button>
          </form>
        </nav>
      </header>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-sm">
          <thead className="bg-olive-soft text-left">
            <tr>
              <th className="p-2">Apto</th>
              <th className="p-2">Tipo</th>
              <th className="p-2">Posição</th>
              <th className="p-2">Área m²</th>
              <th className="p-2">Preço R$</th>
              <th className="p-2">Status</th>
              <th className="p-2">Portais</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {units.map((u) => (
              <tr key={u.id} className="border-t border-black/5">
                <td className="p-2 font-medium">{u.apto}</td>
                <td className="p-2">
                  {u.categoria} {u.tipo}
                </td>
                <td className="p-2">{u.posicao}</td>
                <td className="p-2" colSpan={5}>
                  <form action={saveUnit} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <input name="area" defaultValue={u.area ?? ""} className="w-20 rounded border px-2 py-1" />
                    <input name="preco" defaultValue={u.preco ?? ""} className="w-32 rounded border px-2 py-1" />
                    <select name="status" defaultValue={u.status} className="rounded border px-2 py-1">
                      <option value="disponivel">Disponível</option>
                      <option value="reservada">Reservada</option>
                      <option value="vendida">Vendida</option>
                    </select>
                    <label className="flex items-center gap-1">
                      <input type="checkbox" name="publicar" defaultChecked={u.publicar} /> publicar
                    </label>
                    <button className="rounded bg-sea px-3 py-1 text-white">Salvar</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 mb-3 text-xl font-medium">Últimos contatos</h2>
      <ul className="space-y-2 text-sm">
        {leads.length === 0 && <li className="text-ink/60">Nenhum contato ainda.</li>}
        {leads.map((l) => (
          <li key={l.id} className="rounded bg-white p-3 shadow-sm">
            <b>{l.nome || "Sem nome"}</b> · {l.email} {l.telefone} · {l.pais} · {l.idioma} · {l.origem}
            {l.unidade && <> · unidade {l.unidade}</>}
            {l.mensagem && <p className="mt-1 text-ink/70">{l.mensagem}</p>}
          </li>
        ))}
      </ul>
    </main>
  );
}
