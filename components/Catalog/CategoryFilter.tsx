import Link from "next/link";
import { ViewTransition } from "react";
import { CATEGORIES, type CategoryId } from "@/lib/catalog";
import FilterScroller from "./FilterScroller";
import styles from "./CategoryFilter.module.css";

type Option = { id: CategoryId | null; label: string };

const OPTIONS: Option[] = [
  { id: null, label: "Todos" },
  ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

/**
 * Filtro em forma de tubo: a opção ativa é um trecho "inchado" do cano.
 * O destaque é um ViewTransition nomeado, então ele desliza de uma opção
 * para outra quando o filtro muda.
 */
export default function CategoryFilter({
  active,
  counts,
}: {
  active: CategoryId | null;
  counts: Record<CategoryId | "all", number>;
}) {
  return (
    <FilterScroller
      activeKey={active ?? "all"}
      label="Filtrar por categoria"
      className={styles.filter}
    >
      <ul className={styles.track}>
        {OPTIONS.map((option) => {
          const isActive = option.id === active;
          return (
            <li key={option.id ?? "all"}>
              <Link
                href={option.id ? `/pcs?cat=${option.id}` : "/pcs"}
                scroll={false}
                aria-current={isActive ? "page" : undefined}
                className={styles.option}
              >
                {isActive && (
                  <ViewTransition
                    name="filtro-ativo"
                    share="filter-indicator"
                    default="none"
                  >
                    <span className={styles.indicator} aria-hidden="true" />
                  </ViewTransition>
                )}
                <span className={styles.label}>{option.label}</span>
                <span className={styles.count}>
                  {String(counts[option.id ?? "all"]).padStart(2, "0")}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </FilterScroller>
  );
}
