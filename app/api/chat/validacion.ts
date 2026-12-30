export interface Mensaje {
  role: "user" | "assistant";
  content: string;
}

export const MAX_CARACTERES_VISITANTE = 500;
const MAX_CARACTERES_AGENTE = 1500;
// Impar: el recorte debe empezar y terminar en un mensaje del visitante.
const MAX_MENSAJES = 9;

/**
 * Valida el historial que envía el navegador y lo recorta para acotar el
 * cupo gratuito que gasta cada respuesta. Devuelve null si no es una conversación válida.
 */
export function validarMensajes(cuerpo: unknown): Mensaje[] | null {
  const mensajes = (cuerpo as { mensajes?: unknown } | null)?.mensajes;
  if (!Array.isArray(mensajes) || mensajes.length % 2 === 0) return null;

  const limpios: Mensaje[] = [];
  const recientes = mensajes.slice(-MAX_MENSAJES);
  for (const [indice, mensaje] of recientes.entries()) {
    const role = indice % 2 === 0 ? "user" : "assistant";
    if (mensaje?.role !== role || typeof mensaje.content !== "string") return null;

    const content = mensaje.content.trim();
    if (!content) return null;
    if (role === "user" && content.length > MAX_CARACTERES_VISITANTE) return null;
    limpios.push({ role, content: content.slice(0, MAX_CARACTERES_AGENTE) });
  }
  return limpios;
}
