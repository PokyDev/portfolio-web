"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { BOT } from "../data";
import styles from "./chatDemo.module.css";

interface Mensaje {
  id: number;
  emisor: "bot" | "visitante";
  texto: string;
  hora?: string;
  leido?: boolean;
  /** Mensaje sin respuesta del agente (o aviso de error): se muestra, pero no
   *  se reenvía como historial */
  fallido?: boolean;
}

const RETRASO_LEIDO_MS = 600;
const MAX_CARACTERES = 500; // mismo tope que app/api/chat/validacion.ts

// Fecha (ms) en que vuelve el servicio tras agotar el límite diario. Es solo
// para mostrar la cuenta regresiva al recargar: el límite lo impone el servidor.
const CLAVE_DISPONIBLE_EN = "chat-disponible-en";

function guardarDisponibleEn(fecha: number | null) {
  try {
    if (fecha === null) window.localStorage.removeItem(CLAVE_DISPONIBLE_EN);
    else window.localStorage.setItem(CLAVE_DISPONIBLE_EN, String(fecha));
  } catch {
    // Sin localStorage la cuenta regresiva funciona igual hasta recargar.
  }
}

function leerDisponibleEn() {
  try {
    return Number(window.localStorage.getItem(CLAVE_DISPONIBLE_EN));
  } catch {
    return 0;
  }
}

function formatearRestante(ms: number) {
  const segundos = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(segundos / 3600), Math.floor(segundos / 60) % 60, segundos % 60]
    .map((parte) => String(parte).padStart(2, "0"))
    .join(":");
}

// Etapa D de ContactoChat: velocidad del tipeo del saludo inicial, acotada
// para que un saludo largo no tarde una eternidad en aparecer.
const TIPEO_DURACION_MAX_MS = 900;
const TIPEO_VELOCIDAD_MIN_MS = 12;
const TIPEO_VELOCIDAD_MAX_MS = 28;

function horaActual() {
  return new Date().toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function prefiereMovimientoReducido() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function mensajeInicial(): Mensaje[] {
  // Sin `hora`: se renderiza igual en servidor y cliente, sin riesgo de
  // mismatch de hidratación. Los mensajes siguientes nacen 100% post-mount.
  return [{ id: 0, emisor: "bot", texto: BOT.saludo }];
}

function IconoEnviar() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4Z" />
    </svg>
  );
}

function IconoVolver() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

function IconoLeido({ activo }: { activo: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={activo ? styles.checkLeido : styles.checkEnviado}
    >
      <path d="m2 12 5 5L18 6" />
      <path d="m8 12 5 5L24 6" />
    </svg>
  );
}

interface ChatDemoProps {
  /** Si se provee, muestra un botón de "volver" en el header (uso: ContactoChat) */
  onCerrar?: () => void;
  /** Etapa B de ContactoChat: fondo de header/footer visible */
  fondoVisible?: boolean;
  /** Etapa C de ContactoChat: contenido de header/footer visible */
  contenidoVisible?: boolean;
  /** Etapa D de ContactoChat: área de mensajes visible (dispara el tipeo
   *  del saludo en cada apertura, mientras no haya más mensajes) */
  mensajesVisible?: boolean;
  /** Avisa a ContactoChat que la etapa D terminó (tipeo completo, o paso
   *  instantáneo si ya hay más mensajes que el saludo) */
  onMensajeListo?: () => void;
  /** Deshabilita el botón "volver" mientras la máquina de fases de
   *  ContactoChat está a mitad de una transición */
  transicionando?: boolean;
}

export default function ChatDemo({
  onCerrar,
  fondoVisible = true,
  contenidoVisible = true,
  mensajesVisible = true,
  onMensajeListo,
  transicionando = false,
}: ChatDemoProps) {
  const [mensajes, setMensajes] = useState<Mensaje[]>(mensajeInicial);
  const [borrador, setBorrador] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  // 0 = hay servicio; si no, fecha (ms) en que se renueva el límite diario.
  const [disponibleEn, setDisponibleEn] = useState(0);
  const [ahora, setAhora] = useState(0);
  const [caracteresSaludo, setCaracteresSaludo] = useState(0);
  const [saludoCompleto, setSaludoCompleto] = useState(false);
  const [reinicios, setReinicios] = useState(0);
  const idRef = useRef(1);
  const listaRef = useRef<HTMLDivElement>(null);
  const peticionRef = useRef<AbortController | null>(null);

  const agotado = disponibleEn > 0;

  useEffect(() => {
    const lista = listaRef.current;
    if (lista) lista.scrollTop = lista.scrollHeight;
  }, [mensajes, escribiendo, agotado]);

  // Recupera un límite agotado en una visita anterior.
  useEffect(() => {
    const arranque = window.setTimeout(() => {
      const guardado = leerDisponibleEn();
      if (guardado > Date.now()) {
        setAhora(Date.now());
        setDisponibleEn(guardado);
      }
    }, 0);
    return () => window.clearTimeout(arranque);
  }, []);

  // Recalcula contra el reloj en cada tic, así no se desfasa si la pestaña
  // queda suspendida.
  useEffect(() => {
    if (!agotado) return;
    const intervalo = window.setInterval(() => {
      const actual = Date.now();
      setAhora(actual);
      if (actual >= disponibleEn) {
        setDisponibleEn(0);
        guardarDisponibleEn(null);
      }
    }, 1000);
    return () => window.clearInterval(intervalo);
  }, [agotado, disponibleEn]);

  // Etapa D: cada vez que el área de mensajes se hace visible (se abre el
  // chat) tipea el saludo carácter a carácter — también en reaperturas, no
  // solo la primera vez. Si el visitante ya escribió antes de cerrar (hay
  // más mensajes que el saludo), no hay nada que tipear — se avisa de
  // inmediato para que ContactoChat siga a "abierto".
  useEffect(() => {
    if (!mensajesVisible) return;

    // Todo cambio de estado ocurre dentro de un callback de timer (nunca
    // de forma síncrona en el cuerpo del efecto), para no encadenar renders.
    let intervalo: number | undefined;
    const arranque = window.setTimeout(() => {
      if (mensajes.length > 1 || prefiereMovimientoReducido()) {
        setSaludoCompleto(true);
        onMensajeListo?.();
        return;
      }

      const texto = mensajes[0]?.texto ?? "";
      const velocidad = Math.max(
        TIPEO_VELOCIDAD_MIN_MS,
        Math.min(TIPEO_VELOCIDAD_MAX_MS, TIPEO_DURACION_MAX_MS / Math.max(texto.length, 1)),
      );

      setSaludoCompleto(false);
      setCaracteresSaludo(0);
      let caracteres = 0;
      intervalo = window.setInterval(() => {
        caracteres += 1;
        setCaracteresSaludo(caracteres);
        if (caracteres >= texto.length) {
          window.clearInterval(intervalo);
          setSaludoCompleto(true);
          onMensajeListo?.();
        }
      }, velocidad);
    }, 0);

    return () => {
      window.clearTimeout(arranque);
      window.clearInterval(intervalo);
    };
    // Solo debe reiniciar el tipeo cuando la etapa D se activa de nuevo o
    // tras "Reiniciar" — no en cada cambio de `mensajes`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mensajesVisible, reinicios]);

  async function enviarMensaje(evento: FormEvent) {
    evento.preventDefault();
    const texto = borrador.trim();
    if (!texto || agotado || escribiendo) return;

    const historial = [
      ...mensajes
        .filter((mensaje) => mensaje.id !== 0 && !mensaje.fallido)
        .map((mensaje) => ({
          role: mensaje.emisor === "bot" ? "assistant" : "user",
          content: mensaje.texto,
        })),
      { role: "user", content: texto },
    ];

    const idVisitante = idRef.current++;
    setMensajes((previos) => [
      ...previos,
      { id: idVisitante, emisor: "visitante", texto, hora: horaActual() },
    ]);
    setBorrador("");
    setEscribiendo(true);

    window.setTimeout(() => {
      setMensajes((previos) =>
        previos.map((mensaje) =>
          mensaje.id === idVisitante ? { ...mensaje, leido: true } : mensaje,
        ),
      );
    }, RETRASO_LEIDO_MS);

    const peticion = new AbortController();
    peticionRef.current = peticion;
    let respuesta: string | null = null;
    let limiteHasta = 0;
    try {
      const resultado = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensajes: historial }),
        signal: peticion.signal,
      });
      const datos = await resultado.json();
      if (resultado.ok) respuesta = datos.texto;
      else if (resultado.status === 429) limiteHasta = datos.disponibleEn;
    } catch {
      // Red caída o respuesta ilegible: se avisa abajo como "no disponible".
    }
    // "Reiniciar" canceló esta petición: la conversación ya es otra.
    if (peticion.signal.aborted) return;

    setEscribiendo(false);
    if (respuesta === null) {
      setMensajes((previos) =>
        previos.map((mensaje) =>
          mensaje.id === idVisitante ? { ...mensaje, fallido: true } : mensaje,
        ),
      );
    }
    if (limiteHasta > 0) {
      setAhora(Date.now());
      setDisponibleEn(limiteHasta);
      guardarDisponibleEn(limiteHasta);
      return;
    }
    const idRespuesta = idRef.current++;
    setMensajes((previos) => [
      ...previos,
      {
        id: idRespuesta,
        emisor: "bot",
        texto:
          respuesta ??
          "Ahora mismo no estoy disponible. Inténtalo más tarde o escríbele a Javier por correo.",
        hora: horaActual(),
        fallido: respuesta === null,
      },
    ]);
  }

  function reiniciar() {
    peticionRef.current?.abort();
    setMensajes(mensajeInicial());
    setBorrador("");
    setEscribiendo(false);
    setSaludoCompleto(false);
    setCaracteresSaludo(0);
    setReinicios((n) => n + 1);
  }

  return (
    <div className={styles.chat} aria-label="Chat con el agente de Javier">
      <header
        className={`${styles.chatHeader} ${
          fondoVisible ? styles.chatHeaderVisible : ""
        }`}
      >
        <div
          className={`${styles.chatHeaderContenido} ${
            contenidoVisible ? styles.chatHeaderContenidoVisible : ""
          }`}
        >
          {onCerrar && (
            <button
              type="button"
              className={styles.chatVolver}
              onClick={onCerrar}
              disabled={transicionando}
              aria-label="Cerrar chat"
            >
              <IconoVolver />
            </button>
          )}
          <span className={styles.chatAvatar} aria-hidden="true">
            {BOT.iniciales}
          </span>
          <div className={styles.chatIdentidad}>
            <p className={styles.chatNombre}>{BOT.nombre}</p>
            <p className={styles.chatEstado}>{BOT.estado}</p>
          </div>
          <button
            type="button"
            className={styles.chatReiniciar}
            onClick={reiniciar}
            aria-label="Reiniciar conversación"
            title="Reiniciar conversación"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      </header>

      <div
        className={`${styles.chatMensajes} ${
          mensajesVisible ? styles.chatMensajesVisible : ""
        }`}
        ref={listaRef}
        role="log"
        aria-live="polite"
      >
        {mensajes.map((mensaje) => {
          const esSaludo = mensaje.id === 0;
          const texto =
            esSaludo && !saludoCompleto
              ? mensaje.texto.slice(0, caracteresSaludo)
              : mensaje.texto;

          return (
            <div
              key={mensaje.id}
              className={`${styles.burbujaFila} ${
                mensaje.emisor === "visitante" ? styles.filaVisitante : ""
              }`}
            >
              <p
                className={`${styles.burbuja} ${
                  mensaje.emisor === "visitante"
                    ? styles.burbujaVisitante
                    : styles.burbujaBot
                }`}
              >
                {texto}
                {mensaje.hora && (
                  <span className={styles.burbujaMeta}>
                    {mensaje.hora}
                    {mensaje.emisor === "visitante" && (
                      <IconoLeido activo={Boolean(mensaje.leido)} />
                    )}
                  </span>
                )}
              </p>
            </div>
          );
        })}

        {escribiendo && (
          <div className={styles.burbujaFila}>
            <p
              className={`${styles.burbuja} ${styles.burbujaBot} ${styles.burbujaEscribiendo}`}
              aria-label="El bot está escribiendo"
            >
              <span className={styles.puntoEscritura} />
              <span className={styles.puntoEscritura} />
              <span className={styles.puntoEscritura} />
            </p>
          </div>
        )}

        {agotado && (
          <div className={styles.burbujaFila}>
            <p className={`${styles.burbuja} ${styles.burbujaBot}`}>
              Se acabó el servicio, vuelve en{" "}
              {/* aria-live="off": que el lector no anuncie cada segundo */}
              <span role="timer" aria-live="off" className={styles.cuentaRegresiva}>
                {formatearRestante(disponibleEn - ahora)}
              </span>
            </p>
          </div>
        )}
      </div>

      <form
        className={`${styles.chatForm} ${
          fondoVisible ? styles.chatFormVisible : ""
        }`}
        onSubmit={enviarMensaje}
      >
        <div
          className={`${styles.chatFormContenido} ${
            contenidoVisible ? styles.chatFormContenidoVisible : ""
          }`}
        >
          <label htmlFor="chat-demo-input" className={styles.chatInputLabel}>
            Escribe un mensaje para el agente de Javier
          </label>
          <input
            id="chat-demo-input"
            type="text"
            className={styles.chatInput}
            placeholder={
              agotado ? "Límite diario alcanzado" : "Escribe tu mensaje…"
            }
            value={borrador}
            onChange={(evento) => setBorrador(evento.target.value)}
            disabled={agotado}
            maxLength={MAX_CARACTERES}
            autoComplete="off"
          />
          <button
            type="submit"
            className={styles.chatEnviar}
            disabled={agotado || escribiendo || !borrador.trim()}
            aria-label="Enviar mensaje"
          >
            <IconoEnviar />
          </button>
        </div>
      </form>
    </div>
  );
}
