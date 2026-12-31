import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { CONTEXTO_AGENTE } from "./contexto";
import { validarMensajes, type Mensaje } from "./validacion";

export const maxDuration = 60;

const MODELO = "@cf/google/gemma-4-26b-a4b-it";
const DIA_MS = 86_400_000;

const RESPUESTAS_POR_IP = 15;
// Tope diario de todo el sitio: cubre a quien rote de IP para saltarse el suyo
// y cabe en las 10.000 neuronas diarias gratis de Cloudflare (~19 por respuesta, ~45 con el historial lleno).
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
    // significaría gastar el cupo sin control.
    if (reason === "timeout") throw new Error("Redis no respondió a tiempo");
    if (!success) return reset;
  }
  return null;
}

/** Texto del modelo, o null si Cloudflare agotó su cupo gratuito del día. */
async function preguntar(mensajes: Mensaje[]): Promise<string | null> {
  const respuesta = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODELO,
        max_completion_tokens: 250,
        // Razonar gastaría neuronas y podría consumir todo el tope de tokens.
        chat_template_kwargs: { enable_thinking: false },
        messages: [{ role: "system", content: CONTEXTO_AGENTE }, ...mensajes],
      }),
      signal: AbortSignal.timeout(25_000),
    },
  );

  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    // 429 también significa "sin capacidad" (3040), que es pasajero.
    if (respuesta.status === 429 && /\b3036\b|daily free allocation/.test(detalle)) return null;
    throw new Error(`Cloudflare ${respuesta.status}: ${detalle.slice(0, 200)}`);
  }

  const datos = await respuesta.json();
  // El chat muestra texto plano; el modelo a veces insiste con negritas.
  const texto = datos.choices?.[0]?.message?.content?.replaceAll("**", "").trim();
  if (!texto) throw new Error("Cloudflare respondió sin texto");
  return texto;
}

function limiteAgotado(disponibleEn: number) {
  return Response.json({ error: "limite", disponibleEn }, { status: 429 });
}

function noDisponible() {
  return Response.json({ error: "no-disponible" }, { status: 503 });
}

export async function POST(request: Request) {
  const mensajes = validarMensajes(await request.json().catch(() => null));
  if (!mensajes) return Response.json({ error: "entrada-invalida" }, { status: 400 });

  if (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN) {
    console.error("[chat] Faltan CLOUDFLARE_ACCOUNT_ID o CLOUDFLARE_API_TOKEN");
    return noDisponible();
  }

  try {
    // Vercel sobrescribe este encabezado: el visitante no puede falsificarlo.
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const disponibleEn = await consumirCupo(ip);
    if (disponibleEn !== null) return limiteAgotado(disponibleEn);

    const texto = await preguntar(mensajes);
    // El cupo de Cloudflare se renueva a las 00:00 UTC.
    if (texto === null) return limiteAgotado(Math.ceil(Date.now() / DIA_MS) * DIA_MS);
    return Response.json({ texto });
  } catch (error) {
    // Solo el mensaje: el objeto de error podría arrastrar la conversación.
    console.error("[chat]", error instanceof Error ? error.message : "error desconocido");
    return noDisponible();
  }
}
