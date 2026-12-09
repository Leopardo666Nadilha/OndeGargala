import Link from "next/link";
import styles from "./Footer.module.css";

const LINKS = [
  { href: "/pcs", label: "PCs montados" },
  { href: "/ranking", label: "Ranking" },
  { href: "/guias", label: "Guias" },
  { href: "/analise", label: "Saiba mais" },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.tagline}>
          Todo PC tem um ponto onde o desempenho aperta.
          <br />
          <span>A gente ajuda a achar o seu.</span>
        </p>

        <nav aria-label="Rodapé" className={styles.nav}>
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={styles.link}>
              {link.label}
            </Link>
          ))}
        </nav>

        <p className={styles.legal}>
          <span>© {new Date().getFullYear()} Onde Gargala</span>
          <span>
            Resultados são estimativas baseadas em benchmarks públicos.
          </span>
        </p>
        <p className={styles.wordmark} aria-hidden="true">
          onde gargala<span>?</span>
        </p>
      </div>
    </footer>
  );
}
