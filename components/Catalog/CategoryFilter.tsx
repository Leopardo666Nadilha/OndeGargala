import Link from "next/link";
import { CATEGORIES, type CategoryId } from "@/lib/catalog";
import FilterTrack from "./FilterTrack";
import styles from "./CategoryFilter.module.css";

type Option = { id: CategoryId | null; label: string };

const OPTIONS: Option[] = [
  { id: null, label: "Todos" },
  ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

/**
 * Filtro em forma de tubo: a opção ativa é um trecho "inchado" do cano.
 *
 * São duas camadas iguais: a de baixo tem os links (texto claro) e a de
 * cima é o destaque (fundo verde, texto escuro), recortada no formato da
 * opção ativa. Trocar de filtro só move o recorte.
 */
export default function CategoryFilter({
  active,
  counts,
}: {
  active: CategoryId | null;
  counts: Record<CategoryId | "all", number>;
}) {
  const count = (id: CategoryId | null) =>
    String(counts[id ?? "all"]).padStart(2, "0");

  return (
    <FilterTrack
      activeKey={active ?? "all"}
      label="Filtrar por categoria"
      className={styles.filter}
      railClassName={styles.rail}
    >
      <ul className={styles.track}>
        {OPTIONS.map((option) => (
          <li key={option.id ?? "all"}>
            <Link
              href={option.id ? `/pcs?cat=${option.id}` : "/pcs"}
              scroll={false}
              aria-current={option.id === active ? "page" : undefined}
              className={styles.option}
            >
              <span className={styles.label}>{option.label}</span>
              <span className={styles.count}>{count(option.id)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <ul className={styles.overlay} data-overlay aria-hidden="true">
        {OPTIONS.map((option) => (
          <li key={option.id ?? "all"} className={styles.option}>
            <span className={styles.label}>{option.label}</span>
            <span className={styles.count}>{count(option.id)}</span>
          </li>
        ))}
      </ul>
    </FilterTrack>
  );
}
