"use client";

import { useState } from "react";

import Aside from "./components/Aside";
import ContactoChat from "./components/ContactoChat";
import NavMovil from "./components/NavMovil";
import ScrollButtons from "./components/ScrollButtons";
import SelloPoky from "./components/SelloPoky";
import TarjetaProyecto from "./components/TarjetaProyecto";
import ThemeToggle from "@/app/components/shared/theme/ThemeToggle";

import { IDENTIDAD, PROYECTOS, SOBRE_MI } from "./data";
import styles from "./landing.module.css";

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
          aria-label="Sobre mí"
        >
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
          id="proyectos"
          className={styles.seccion}
          aria-label="Proyectos"
        >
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

        <section id="contacto" className={styles.seccion} aria-label="Contacto">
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
                href="/cv/cv-javier-socha.pdf"
                download="CV Javier Andrés Socha Maldonado.pdf"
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
