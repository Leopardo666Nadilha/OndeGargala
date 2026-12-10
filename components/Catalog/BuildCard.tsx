import Link from "next/link";
import {
  PART_LABELS,
  PART_ORDER,
  balanceOf,
  bottleneckOf,
  formatPrice,
  getCategory,
  type Build,
} from "@/lib/catalog";
import TubeProfile from "./TubeProfile";
import styles from "./BuildCard.module.css";

export default function BuildCard({ build }: { build: Build }) {
  const neck = bottleneckOf(build);
  const category = getCategory(build.category);

  return (
    <article
      className={`build-card ${styles.card}`}
      data-category={build.category}
    >
      <header className={styles.top}>
        <span className={styles.code}>{build.code}</span>
        <span className={styles.tag}>{category.label}</span>
      </header>

      <TubeProfile id={build.id} scores={build.scores} bottleneck={neck} />

      <p className={styles.reading}>
        gargalo <strong>{PART_LABELS[neck]}</strong>
        <span aria-hidden="true">·</span>
        equilíbrio {balanceOf(build)}%
      </p>

      <h2 className={styles.name}>{build.name}</h2>
      <p className={styles.blurb}>{build.blurb}</p>

      <dl className={styles.specs}>
        {PART_ORDER.map((key) => (
          <div key={key} data-neck={key === neck || undefined}>
            <dt>{PART_LABELS[key]}</dt>
            <dd>{build.parts[key]}</dd>
          </div>
        ))}
      </dl>

      <footer className={styles.foot}>
        <p className={styles.price}>
          <span>R$</span>
          {formatPrice(build.price)}
        </p>
        <Link href={`/pcs/${build.id}`} className={styles.more}>
          Detalhes
          <span className="visually-hidden"> de {build.name}</span>
          <span aria-hidden="true" className={styles.arrow}>
            →
          </span>
        </Link>
      </footer>
    </article>
  );
}
