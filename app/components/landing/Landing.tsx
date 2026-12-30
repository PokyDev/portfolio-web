"use client";

import { useState } from "react";

import Aside from "./components/Aside";
import ContactoChat from "./components/ContactoChat";
import NavMovil from "./components/NavMovil";
import ScrollButtons from "./components/ScrollButtons";
import SelloPoky from "./components/SelloPoky";
import TarjetaProyecto from "./components/TarjetaProyecto";
import ThemeToggle from "@/app/components/shared/theme/ThemeToggle";

import {
  CONOCIMIENTOS,
  ENLACE_CV,
  IDENTIDAD,
  PROYECTOS,
  SOBRE_MI,
  type Conocimiento,
} from "./data";
import styles from "./landing.module.css";

function ListaConocimientos({ items }: { items: readonly Conocimiento[] }) {
  return (
    <dl className={styles.listaConocimientos}>
      {items.map(({ nombre, detalle }) => (
        <div key={nombre} className={styles.conocimiento}>
          <dt>{nombre}</dt>
          <dd>{detalle}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Landing() {
  // Único reproductor abierto a la vez en toda la landing — el slug del
  // proyecto activo, o null si ninguno está abierto.
  const [proyectoAbierto, setProyectoAbierto] = useState<string | null>(null);

  return (
    <div className={styles.layout}>
      <Aside />
      {/* Barra sticky + sidebar de secciones, solo móvil (< 1024px). La barra
          participa del flujo de .layout con `order`, como los bloques del aside */}
      <NavMovil />
      <ThemeToggle />
      <ScrollButtons />

      <main className={styles.contenido}>
        <section
          id="sobre-mi"
          className={styles.seccion}
          aria-labelledby="titulo-sobre-mi"
        >
          <h2 id="titulo-sobre-mi" className={styles.tituloSeccion}>
            Sobre mí
          </h2>
          <div className={styles.sobreMi}>
            {SOBRE_MI.map((parrafo, index) => (
              <p
                key={index}
                className={`${styles.parrafo} ${styles.parrafoAmplio}`}
              >
                {parrafo}
              </p>
            ))}
          </div>
        </section>

        <section
          id="conocimientos"
          className={styles.seccion}
          aria-labelledby="titulo-conocimientos"
        >
          <h2 id="titulo-conocimientos" className={styles.tituloSeccion}>
            Conocimientos adquiridos
          </h2>
          <div className={styles.conocimientos}>
            <div>
              <h3 className={styles.subtitulo}>Problemas y soluciones</h3>
              <p className={styles.parrafo}>{CONOCIMIENTOS.problemas.intro}</p>
              <ol className={styles.pasos}>
                {CONOCIMIENTOS.problemas.pasos.map((paso) => (
                  <li key={paso}>{paso}</li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className={styles.subtitulo}>Lenguajes</h3>
              {CONOCIMIENTOS.lenguajes.map(({ nivel, items }) => (
                <div key={nivel} className={styles.nivel}>
                  <h4>{nivel}</h4>
                  <ListaConocimientos items={items} />
                </div>
              ))}
            </div>
            <div>
              <h3 className={styles.subtitulo}>Herramientas</h3>
              <ListaConocimientos items={CONOCIMIENTOS.herramientas} />
            </div>
            <div>
              <h3 className={styles.subtitulo}>Enfoque profesional</h3>
              <p className={styles.parrafo}>{CONOCIMIENTOS.enfoque}</p>
            </div>
          </div>
        </section>

        <section
          id="proyectos"
          className={styles.seccion}
          aria-labelledby="titulo-proyectos"
        >
          <h2 id="titulo-proyectos" className={styles.tituloSeccion}>
            Proyectos
          </h2>
          <div className={styles.proyectos}>
            {PROYECTOS.map((proyecto) => (
              <TarjetaProyecto
                key={proyecto.slug}
                proyecto={proyecto}
                abierto={proyectoAbierto === proyecto.slug}
                onAbrir={() => setProyectoAbierto(proyecto.slug)}
                onCerrar={() => setProyectoAbierto(null)}
              />
            ))}
          </div>
        </section>

        <section
          id="contacto"
          className={styles.seccion}
          aria-labelledby="titulo-contacto"
        >
          <h2 id="titulo-contacto" className={styles.tituloSeccion}>
            Contacto
          </h2>
          <div className={styles.contactoGrid}>
            <div className={`${styles.contactoTexto} ${styles.seccionCentrada}`}>
              <p className={styles.parrafo}>
                ¿Un proyecto en mente? Escríbeme a{" "}
                <a
                  href={`mailto:${IDENTIDAD.email}`}
                  className={styles.enlace}
                >
                  {IDENTIDAD.email}
                </a>{" "}
                o descarga mi hoja de vida.
              </p>
              {/* Único CTA de la vista — dupla lavender/indigo invertida por tema */}
              <a
                {...ENLACE_CV}
                className={styles.cta}
              >
                Descargar CV (PDF)
              </a>
            </div>

            {/* Agente conversacional (app/api/chat), oculto tras un
                placeholder hasta que se activa. */}
            <ContactoChat />
          </div>
        </section>

        <footer className={styles.footer}>
          <SelloPoky />
        </footer>
      </main>
    </div>
  );
}
