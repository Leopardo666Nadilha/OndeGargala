import styles from "./HowItWorks.module.css";

type Step = {
  index: string;
  title: string;
  body: string;
  glyph: "open" | "scan" | "neck";
  tags?: string[];
};

const STEPS: Step[] = [
  {
    index: "01",
    title: "Monte o fluxo",
    body: "Informe processador, placa de vídeo, memória e fonte. Cada peça vira um trecho do tubo.",
    glyph: "open",
  },
  {
    index: "02",
    title: "Medimos a vazão",
    body: "Comparamos o desempenho de cada peça em benchmarks de jogos e trabalho para ver quanto cada trecho deixa passar.",
    glyph: "scan",
  },
  {
    index: "03",
    title: "Achamos o estreitamento",
    body: "O trecho mais apertado é o gargalo. Sugerimos peças que alargam esse ponto e ainda encaixam no resto do setup.",
    glyph: "neck",
    tags: ["soquete", "consumo", "orçamento"],
  },
];

function Glyph({ kind }: { kind: Step["glyph"] }) {
  const pinched = kind === "neck";
  const top = pinched
    ? "M2 10 C38 10 48 20 60 20 C72 20 82 10 118 10"
    : "M2 12 H118";
  const bottom = pinched
    ? "M2 38 C38 38 48 28 60 28 C72 28 82 38 118 38"
    : "M2 36 H118";

  return (
    <svg
      className={styles.glyph}
      data-kind={kind}
      viewBox="0 0 120 48"
      fill="none"
      aria-hidden="true"
    >
      <path d={top} className={styles.wall} />
      <path d={bottom} className={styles.wall} />
      {kind === "open" &&
        [30, 60, 90].map((x) => (
          <line key={x} x1={x} x2={x} y1={14} y2={34} className={styles.ring} />
        ))}
      {kind === "scan" && (
        <>
          {[30, 60, 90].map((x) => (
            <line
              key={x}
              x1={x}
              x2={x}
              y1={14}
              y2={34}
              className={styles.ringOn}
            />
          ))}
          <line x1={0} x2={0} y1={6} y2={42} className={styles.scan} />
        </>
      )}
      {pinched && (
        <>
          <path
            d="M44 15.5 C50 19 54 20 60 20 C66 20 70 19 76 15.5"
            className={styles.hot}
          />
          <path
            d="M44 32.5 C50 29 54 28 60 28 C66 28 70 29 76 32.5"
            className={styles.hot}
          />
        </>
      )}
    </svg>
  );
}

export default function HowItWorks() {
  return (
    <section
      id="como-funciona"
      className={styles.section}
      aria-labelledby="como-funciona-title"
    >
      <header className={styles.aside}>
        <p className={styles.eyebrow}>como funciona</p>
        <h2 id="como-funciona-title" className={styles.title}>
          Do fluxo
          <br />
          ao encaixe.
        </h2>
      </header>

      <div className={styles.track}>
        <span className={styles.rail} aria-hidden="true" />
        <ol className={styles.steps}>
          {STEPS.map((step) => (
            <li key={step.index} className={styles.step}>
              <span className={styles.node} aria-hidden="true" />
              <div className={styles.stepHead}>
                <span className={styles.index}>{step.index}</span>
                <Glyph kind={step.glyph} />
              </div>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepBody}>{step.body}</p>
              {step.tags && (
                <ul
                  className={styles.tags}
                  aria-label="O que checamos no encaixe"
                >
                  {step.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
