import type { CSSProperties } from "react";
import type { Metadata } from "next";
import BuildCard from "@/components/Catalog/BuildCard";
import { BUILDS, CATEGORIES, formatPrice, getBuilds } from "@/lib/catalog";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PCs montados — Onde gargala?",
  description:
    "Configurações prontas de PC, cada uma com o desenho do seu fluxo e do seu gargalo.",
};

const prices = BUILDS.map((b) => b.price);

export default function CatalogPage() {
  const builds = getBuilds();

  return (
    <section className={styles.catalog} aria-labelledby="catalogo-title">
      <header className={styles.head}>
        <p className={styles.eyebrow}>catálogo</p>
        <h1 id="catalogo-title" className={styles.title}>
          PCs montados
        </h1>
        <p className={styles.lede}>
          Configurações prontas, cada uma com o desenho do próprio fluxo. O
          trecho quente é onde ela aperta primeiro.
        </p>
        <ul className={styles.stats}>
          <li>
            <strong>{BUILDS.length}</strong>configurações
          </li>
          <li>
            <strong>{CATEGORIES.length}</strong>faixas
          </li>
          <li>
            <strong>
              {formatPrice(Math.min(...prices))}–
              {formatPrice(Math.max(...prices))}
            </strong>
            faixa de preço (R$)
          </li>
        </ul>
      </header>

      <ul className={styles.grid}>
        {builds.map((build, i) => (
          <li
            key={build.id}
            className={styles.item}
            style={{ "--i": i } as CSSProperties}
          >
            <BuildCard build={build} />
          </li>
        ))}
      </ul>
    </section>
  );
}
