"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./Header.module.css";

const BUILDS = [
  { href: "/pcs?cat=entrada", name: "Entrada", meta: "até R$ 3 mil" },
  {
    href: "/pcs?cat=custo-beneficio",
    name: "Custo-benefício",
    meta: "equilíbrio",
  },
  { href: "/pcs?cat=high-end", name: "High end", meta: "4K" },
];

const LINKS = [
  { href: "/ranking", label: "Ranking" },
  { href: "/guias", label: "Guias" },
];

/** Marca: um tubo com um estreitamento no meio. */
function Mark() {
  return (
    <svg
      className={styles.mark}
      viewBox="0 0 28 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        className={styles.markWall}
        d="M1 3 C9 3 11 8 14 8 C17 8 19 3 27 3"
      />
      <path
        className={styles.markWall}
        d="M1 17 C9 17 11 12 14 12 C17 12 19 17 27 17"
      />
      <circle className={styles.markDot} cx="14" cy="10" r="1.6" />
    </svg>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [buildsOpen, setBuildsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Some ao rolar para baixo, volta ao rolar para cima.
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        setHidden(y > 240 && y > lastY);
        lastY = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Fecha o dropdown ao clicar fora ou apertar Esc.
  useEffect(() => {
    if (!buildsOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node))
        setBuildsOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setBuildsOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [buildsOpen]);

  // Menu do celular: trava a rolagem, fecha com Esc e ao voltar pro desktop.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const wide = window.matchMedia("(min-width: 861px)");
    const onWide = () => wide.matches && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  const closeAll = () => {
    setMenuOpen(false);
    setBuildsOpen(false);
  };

  return (
    <header
      className={styles.header}
      data-scrolled={scrolled || menuOpen || undefined}
      data-hidden={(hidden && !menuOpen && !buildsOpen) || undefined}
    >
      <div className={styles.bar}>
        <Link href="/" className={styles.brand} onClick={closeAll}>
          <Mark />
          <span>
            onde gargala<span className={styles.q}>?</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Principal">
          <div
            ref={dropdownRef}
            className={styles.dropdown}
            data-open={buildsOpen || undefined}
            onMouseEnter={() => setBuildsOpen(true)}
            onMouseLeave={() => setBuildsOpen(false)}
            onBlur={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null,
                )
              ) {
                setBuildsOpen(false);
              }
            }}
          >
            <button
              type="button"
              className={styles.link}
              aria-expanded={buildsOpen}
              aria-controls="menu-pcs"
              onClick={(event) =>
                // Com mouse o hover já abriu: o clique só confirma.
                // Pelo teclado (detail 0) o clique alterna.
                setBuildsOpen((open) => (event.detail > 0 ? true : !open))
              }
            >
              PCs montados
              <svg
                className={styles.caret}
                width="9"
                height="6"
                viewBox="0 0 10 6"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M1 1L5 5L9 1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div id="menu-pcs" className={styles.panel}>
              <ul className={styles.panelList}>
                {BUILDS.map((build) => (
                  <li key={build.href}>
                    <Link
                      href={build.href}
                      className={styles.panelItem}
                      onClick={closeAll}
                    >
                      <span>{build.name}</span>
                      <span className={styles.panelMeta}>{build.meta}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/pcs" className={styles.panelAll} onClick={closeAll}>
                Ver catálogo completo <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={styles.link}>
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/analise" className={styles.cta}>
          Saiba mais
        </Link>

        <button
          type="button"
          className={styles.burger}
          aria-expanded={menuOpen}
          aria-controls="menu-mobile"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </div>

      <div
        id="menu-mobile"
        className={styles.sheet}
        data-open={menuOpen || undefined}
        inert={!menuOpen}
      >
        <nav aria-label="Menu" className={styles.sheetNav}>
          <p className={styles.sheetLabel}>PCs montados</p>
          <ul className={styles.sheetBuilds}>
            {BUILDS.map((build) => (
              <li key={build.href}>
                <Link href={build.href} onClick={closeAll}>
                  {build.name}
                  <span className={styles.panelMeta}>{build.meta}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/pcs" onClick={closeAll} className={styles.sheetAll}>
                Ver todos →
              </Link>
            </li>
          </ul>
          <ul className={styles.sheetLinks}>
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={closeAll}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/analise" onClick={closeAll}>
                Saiba mais
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
