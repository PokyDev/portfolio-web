import Anthropic from "@anthropic-ai/sdk";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { CONTEXTO_AGENTE } from "./contexto";
import { validarMensajes } from "./validacion";

export const maxDuration = 60;

const RESPUESTAS_POR_IP = 15;
// Tope diario de todo el sitio: cubre a quien rote de IP para saltarse el suyo.
const RESPUESTAS_GLOBALES = 200;

function crearLimite(redis: Redis, respuestas: number, prefix: string) {
  return new Ratelimit({
    redis,
    limiter: Ratelimit.fixedWindow(respuestas, "1 d"),
    prefix,
  });
}

/** Devuelve cuándo vuelve el servicio (ms), o null si aún hay cupo. */
async function consumirCupo(ip: string): Promise<number | null> {
  const redis = Redis.fromEnv();
  for (const [limite, clave] of [
    [crearLimite(redis, RESPUESTAS_POR_IP, "chat:ip"), ip],
    [crearLimite(redis, RESPUESTAS_GLOBALES, "chat:global"), "todos"],
  ] as const) {
    const { success, reset, reason } = await limite.limit(clave);
    // La librería deja pasar si Redis no contesta a tiempo; aquí eso
    // significaría gastar saldo sin control.
    if (reason === "timeout") throw new Error("Redis no respondió a tiempo");
    if (!success) return reset;
  }
  return null;
}

function noDisponible() {
  return Response.json({ error: "no-disponible" }, { status: 503 });
}

export async function POST(request: Request) {
  const mensajes = validarMensajes(await request.json().catch(() => null));
  if (!mensajes) return Response.json({ error: "entrada-invalida" }, { status: 400 });

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("[chat] Falta ANTHROPIC_API_KEY");
    return noDisponible();
  }

  try {
    // Vercel sobrescribe este encabezado: el visitante no puede falsificarlo.
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const disponibleEn = await consumirCupo(ip);
    if (disponibleEn !== null) {
      return Response.json({ error: "limite", disponibleEn }, { status: 429 });
    }

    const respuesta = await new Anthropic({ timeout: 25_000, maxRetries: 1 }).messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 1024,
      output_config: { effort: "low" },
      system: CONTEXTO_AGENTE,
      messages: mensajes,
    });

    if (respuesta.stop_reason === "refusal") {
      return Response.json({ texto: "Prefiero no hablar de eso. ¿Te cuento sobre Javier o sus proyectos?" });
    }

    const texto = respuesta.content
      .flatMap((bloque) => (bloque.type === "text" ? [bloque.text] : []))
      .join("")
      .trim();
    if (!texto) throw new Error(`Respuesta sin texto (${respuesta.stop_reason})`);
    return Response.json({ texto });
  } catch (error) {
    // Solo el mensaje: el objeto de error podría arrastrar la conversación.
    console.error("[chat]", error instanceof Error ? error.message : "error desconocido");
    return noDisponible();
  }
}
