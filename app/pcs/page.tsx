import { ViewTransition, type CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import BuildCard from "@/components/Catalog/BuildCard";
import CategoryFilter from "@/components/Catalog/CategoryFilter";
import {
  BUILDS,
  CATEGORIES,
  formatPrice,
  getBuilds,
  getCategory,
  isCategoryId,
  type CategoryId,
} from "@/lib/catalog";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PCs montados — Onde gargala?",
  description:
    "Configurações prontas de PC, cada uma com o desenho do seu fluxo e do seu gargalo.",
};

const prices = BUILDS.map((b) => b.price);

const counts = {
  all: BUILDS.length,
  ...Object.fromEntries(CATEGORIES.map((c) => [c.id, getBuilds(c.id).length])),
} as Record<CategoryId | "all", number>;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string | string[] }>;
}) {
  const { cat } = await searchParams;
  const active = isCategoryId(cat) ? cat : null;
  const builds = getBuilds(active ?? undefined);
  const category = active ? getCategory(active) : null;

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

      <div className={styles.toolbar}>
        <CategoryFilter active={active} counts={counts} />
        <p className={styles.result} aria-live="polite">
          {category ? (
            <>
              {category.label} <span>· {category.meta}</span>
            </>
          ) : (
            "Todas as faixas"
          )}
          <span>
            {" "}
            · {builds.length}{" "}
            {builds.length === 1 ? "configuração" : "configurações"}
          </span>
        </p>
      </div>

      {builds.length > 0 ? (
        <ul className={styles.grid}>
          {/* Cards que ficam deslizam para a nova posição; os que saem somem.
              Os que entram usam a animação em cascata do CSS (.item). */}
          {builds.map((build, i) => (
            <ViewTransition
              key={build.id}
              name={`pc-${build.id}`}
              share="card-move"
              update="card-move"
              exit="card-exit"
              default="none"
            >
              <li className={styles.item} style={{ "--i": i } as CSSProperties}>
                <BuildCard build={build} />
              </li>
            </ViewTransition>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>Nenhuma configuração nessa faixa ainda.</p>
          <Link href="/pcs" scroll={false}>
            Ver todas →
          </Link>
        </div>
      )}
    </section>
  );
}
