import type { CSSProperties } from "react";
import styles from "./PinchWord.module.css";

/**
 * Palavra cujas letras se estreitam uma de cada vez, como um gargalo
 * percorrendo o texto. Usa o eixo de largura (wdth) da Bricolage Grotesque.
 */
export default function PinchWord({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const letters = Array.from(text);
  return (
    <span className={`${styles.word} ${className ?? ""}`}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true" className={styles.letters}>
        {letters.map((letter, i) => (
          <span
            key={i}
            className={styles.letter}
            style={{ "--i": i, "--n": letters.length } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </span>
    </span>
  );
}
