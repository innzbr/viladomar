# CSQ Vila do Mar · site próprio

Site do inventário do CSQ Vila do Mar (frente mar, Jardim Oceania, João Pessoa), pensado para comprador internacional. É a fonte única dos dados: o site, a maquete 3D, o concierge e os feeds dos portais leem o mesmo inventário.

**Stack:** Next.js 16 (App Router, Cache Components, TypeScript), React 19, Tailwind 4, Neon Postgres com Drizzle, three.js (React Three Fiber), Anthropic API, Vercel.

## O que tem

- Páginas em 6 idiomas (pt, en, es, de, fr, it) com hreflang, canonical, JSON-LD e sitemap.
- Maquete 3D interativa: unidades à venda em dourado, filtros por categoria e frente mar.
- Ficha de cada unidade, plano de pagamento e preço em R$, € ou US$.
- Guia de residência por investimento (RN 36).
- Concierge (chat) com Claude que responde no idioma do visitante e alerta a equipe por Telegram, Slack ou e-mail.
- Formulário de contato com o mesmo alerta e registro no banco.
- Feeds para portais: `/feeds/kyero.xml` (Kyero v3) e `/feeds/inventario.json`.
- Painel `/admin` para mudar preço, área, status e o que vai para os portais. Cada mudança fica registrada e atualiza o site e os feeds na hora.

## Rodar local

```bash
npm install
cp .env.example .env.local   # preencha o que tiver
npm run dev
```

Sem `DATABASE_URL` o site usa `data/inventario.json`.

## Colocar no ar (Vercel + Neon)

1. Na Vercel, **Add New > Project** e importe `innzbr/viladomar`.
2. Em **Storage**, crie um banco **Neon** e ligue ao projeto (cria `DATABASE_URL`).
3. Em **Settings > Environment Variables**, preencha as variáveis do `.env.example`.
4. Crie as tabelas e carregue o inventário, uma vez:
   ```bash
   vercel env pull .env.local
   npm run db:push
   npm run db:seed
   ```
5. Faça o deploy. Depois aponte o domínio e atualize `NEXT_PUBLIC_SITE_URL`.

## Atualizar a tabela de vendas

Pelo painel `/admin`, ou gerando um novo `data/inventario.json` com `ferramentas/ler_tabela_pdf.py` (na pasta do projeto) e rodando `npm run db:seed` de novo.
