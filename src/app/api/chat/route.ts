import Anthropic from "@anthropic-ai/sdk";
import { getInventory } from "@/lib/inventory";
import { conciergeSystem } from "@/lib/concierge";
import { notifyTeam, hasContact } from "@/lib/notify";
import { db, schema } from "@/db";

// Accepts the standard name and the name used in the Vercel project.
const apiKey =
  process.env.ANTHROPIC_API_KEY ?? process.env.api_anthropics_key ?? process.env.API_ANTHROPICS_KEY ?? process.env.Api_anthropics_key;
const client = new Anthropic({ apiKey });
const MAX_TURNS = 30;
const seen = new Set<string>(); // conversations already announced (per server instance)
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 12;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(ip)) return new Response("Too many requests", { status: 429 });

  const body = await req.json().catch(() => null);
  const raw: unknown[] = Array.isArray(body?.messages) ? body.messages : [];
  const messages: Anthropic.Beta.BetaMessageParam[] = raw
    .slice(-MAX_TURNS)
    .filter((m): m is { role: "user" | "assistant"; content: string } => !!m && typeof m === "object" && ["user", "assistant"].includes((m as { role: string }).role) && typeof (m as { content: unknown }).content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
    .filter((m) => m.content);
  if (!messages.length || messages[messages.length - 1].role !== "user") return new Response("Bad request", { status: 400 });

  const id = String(body?.id ?? "").slice(0, 64);
  const lang = String(body?.lang ?? "").slice(0, 5);
  const page = String(body?.page ?? "").slice(0, 120);
  const last = messages[messages.length - 1].content as string;
  const inv = await getInventory();

  // Alert the team on a new conversation and whenever the visitor leaves contact details.
  const transcript = messages.map((m) => `${m.role === "user" ? "Visitante" : "Concierge"}: ${m.content}`).join("\n");
  if (!seen.has(id) || hasContact(last)) {
    seen.add(id);
    const lead = hasContact(last);
    notifyTeam(lead ? `🔔 Lead no chat do Vila do Mar (${lang})` : `💬 Nova conversa no site (${lang})`, `Página: ${page}\nConversa ${id}\n\n${transcript}`);
    if (lead && db) db.insert(schema.leads).values({ origem: "chat", idioma: lang, mensagem: last, conversa: messages }).catch(console.error);
  }

  const stream = client.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 4096,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: [{ type: "text", text: conciergeSystem(inv), cache_control: { type: "ephemeral" } }],
    messages,
  });

  const enc = new TextEncoder();
  const out = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") controller.enqueue(enc.encode(ev.delta.text));
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(enc.encode("\n—"));
      } catch (err) {
        if (err instanceof Anthropic.RateLimitError) console.error("[chat] rate limited");
        else if (err instanceof Anthropic.APIError) console.error(`[chat] API error ${err.status}`, err.message);
        else console.error("[chat]", err);
      } finally {
        controller.close();
      }
    },
  });
  return new Response(out, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
