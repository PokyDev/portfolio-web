"use client";

import Image from "next/image";
import { useScrollspy } from "@/app/components/landing/hooks/useScrollspy";
import { ENLACE_CV, IDENTIDAD, IDS_SECCIONES, SECCIONES } from "../data";
import Sociales from "./Sociales";
import styles from "../landing.module.css";

export default function Aside() {
  const seccionActiva = useScrollspy(IDS_SECCIONES);

  return (
    <aside className={styles.aside}>
      <div className={styles.identidad}>
        <Image
          src={IDENTIDAD.foto}
          alt="Foto de Javier Socha"
          width={290}
          height={290}
          sizes="88px"
          priority
          className={styles.avatar}
        />
        {/* h1 único de la página: al no existir ya la sección de perfil,
            la identidad del aside asume el heading principal. */}
        <h1 className={styles.nombre}>{IDENTIDAD.nombre}</h1>
        <p className={styles.alias}>{IDENTIDAD.alias}</p>
        <p className={styles.habilidad}>{IDENTIDAD.habilidad}</p>
        <p className={`${styles.tagline} ${styles.taglinePrincipal}`}>
          <span className={styles.taglineBold}>
            {IDENTIDAD.tagline_principal.init_bold}
          </span>
          {" "}

          <span>
            {IDENTIDAD.tagline_principal.content}
          </span>
          {" "}

          <span className={styles.taglineBold}>
            {IDENTIDAD.tagline_principal.bold_content}
          </span>
          {" "}
          
          {IDENTIDAD.tagline_principal.rest_content}
        </p>
        <p className={`${styles.tagline} ${styles.taglineSecundario}`}>
          <span className={styles.taglineBold}>
            {IDENTIDAD.tagline_secundario.init_bold}
          </span>
          {" "}
          {IDENTIDAD.tagline_secundario.content}
        </p>
      </div>

      <nav className={styles.nav} aria-label="Secciones del portafolio">
        <ul className={styles.navLista}>
          {SECCIONES.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`${styles.navLink} ${seccionActiva === id ? styles.navLinkActivo : ""
                  }`}
              >
                <span className={styles.navMarcador} aria-hidden="true" />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <a {...ENLACE_CV} className={`${styles.enlace} ${styles.enlaceCvAside}`}>
        Descargar CV
      </a>
      <Sociales className={styles.sociales} />
    </aside>
  );
}
