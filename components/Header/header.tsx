"use client";

import { useState } from "react";
import styles from "./Header.module.css";
import Link from "next/link";

export default function Header() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(false);
  const [isDesktopDropdownOpen, setIsDesktopDropdownOpen] = useState(false);

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.title}>
        Onde gargala?
      </Link>
      <div className={styles.desktopNav}>
        <div className={styles.navContainer}>
          <div
            className={`${styles.dropdownContainer} ${
              isDesktopDropdownOpen ? styles.open : ""
            }`}
          >
            <button
              className={styles.dropdownTrigger}
              onClick={() => setIsDesktopDropdownOpen(!isDesktopDropdownOpen)}
            >
              PCs Montados
              <svg
                width="10"
                height="6"
                viewBox="0 0 10 6"
                fill="none"
                stroke="currentColor"
                style={{
                  transform: isDesktopDropdownOpen ? "rotate(180deg)" : "rotate(0)",
                  transition: "0.2s",
                }}
              >
                <path
                  d="M1 1L5 5L9 1"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className={styles.dropdownMenu}>
              <Link
                href="/pcs?cat=entrada"
                className={styles.dropdownItem}
                onClick={() => setIsDesktopDropdownOpen(false)}
              >
                Entrada (Até R$ 3k)
              </Link>
              <Link
                href="/pcs?cat=custo-beneficio"
                className={styles.dropdownItem}
                onClick={() => setIsDesktopDropdownOpen(false)}
              >
                Custo-Benefício
              </Link>
              <Link
                href="/pcs?cat=high-end"
                className={styles.dropdownItem}
                onClick={() => setIsDesktopDropdownOpen(false)}
              >
                High End / 4K
              </Link>
              <div className={styles.separator}></div>
              <Link
                href="/pcs"
                className={`${styles.dropdownItem} ${styles.viewAll}`}
                onClick={() => setIsDesktopDropdownOpen(false)}
              >
                Ver catálogo completo →
              </Link>
            </div>
          </div>

          <Link href="/ranking" className={styles.pclink}>
            Ranking PC
          </Link>
          <Link href="/guias" className={styles.pclink}>
            Guias
          </Link>
        </div>
        <Link href="/analise" className={styles.ctaButton}>
          Verificar Gargalo
        </Link>
      </div>

      {/* BOTÃO HAMBÚRGUER (Só aparece no Mobile via CSS) */}
      <button
        className={styles.hamburgerBtn}
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Abrir menu"
      >
        {/* Muda ícone se estiver aberto ou fechado */}
        {isMobileOpen ? (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M18 6L6 18M6 6l12 12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M4 6h16M4 12h16M4 18h16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* MENU MOBILE EXPANDIDO */}
      {/* Essa div só existe se isMobileOpen for true */}
      {isMobileOpen && (
        <div className={styles.mobileMenuContainer}>
          {/* Accordion PCs Montados */}
          <div className={styles.mobileAccordion}>
            <button
              onClick={() => setIsSubMenuOpen(!isSubMenuOpen)}
              className={styles.mobileAccordionTrigger}
            >
              PCs Montados
              <svg
                width="12"
                height="8"
                viewBox="0 0 10 6"
                fill="none"
                stroke="currentColor"
                style={{
                  transform: isSubMenuOpen ? "rotate(180deg)" : "rotate(0)",
                  transition: "0.2s",
                }}
              >
                <path
                  d="M1 1L5 5L9 1"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {isSubMenuOpen && (
              <div className={styles.mobileSubMenu}>
                <Link
                  href="/pcs?cat=entrada"
                  className={styles.mobileLink}
                  onClick={() => setIsMobileOpen(false)}
                >
                  Entrada
                </Link>
                <Link
                  href="/pcs?cat=custo-beneficio"
                  className={styles.mobileLink}
                  onClick={() => setIsMobileOpen(false)}
                >
                  Custo-Benefício
                </Link>
                <Link
                  href="/pcs?cat=high-end"
                  className={styles.mobileLink}
                  onClick={() => setIsMobileOpen(false)}
                >
                  High End
                </Link>
                <Link
                  href="/pcs"
                  className={styles.mobileLink}
                  style={{ color: "#818cf8" }}
                  onClick={() => setIsMobileOpen(false)}
                >
                  Ver Todos
                </Link>
              </div>
            )}
          </div>
          <Link
            href="/ranking"
            className={styles.mobileLink}
            onClick={() => setIsMobileOpen(false)}
          >
            Ranking PC
          </Link>
          <Link
            href="/guias"
            className={styles.mobileLink}
            onClick={() => setIsMobileOpen(false)}
          >
            Guias
          </Link>
          <div className={styles.mobileCtaContainer}>
            <Link
              href="/analise"
              className={styles.ctaButton}
              style={{ display: "block", textAlign: "center", width: "100%" }}
              onClick={() => setIsMobileOpen(false)}
            >
              Verificar Gargalo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
