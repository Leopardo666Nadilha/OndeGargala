import { PART_ORDER, type PartKey } from "@/lib/catalog";
import styles from "./TubeProfile.module.css";

const W = 240;
const H = 48;
const CY = H / 2;
const STEP = W / PART_ORDER.length;
const stageX = (i: number) => STEP * (i + 0.5);

/** Meia-largura do tubo para uma pontuação 0–100. */
const half = (score: number) => 4 + (score / 100) * 16;

const smooth = (t: number) => t * t * (3 - 2 * t);

function profile(scores: number[]) {
  const widths = scores.map(half);
  const at = (x: number) => {
    const first = stageX(0);
    const last = stageX(widths.length - 1);
    if (x <= first) {
      const f = (first - x) / first;
      return widths[0] * (1 + 0.6 * f * f);
    }
    if (x >= last) {
      const f = (x - last) / (W - last);
      return widths[widths.length - 1] * (1 + 0.6 * f * f);
    }
    const i = Math.min(widths.length - 2, Math.floor((x - first) / STEP));
    const t = smooth((x - stageX(i)) / STEP);
    return widths[i] + (widths[i + 1] - widths[i]) * t;
  };

  const top: string[] = [];
  const bottom: string[] = [];
  for (let x = 0; x <= W; x += 3) {
    const h = at(x);
    top.push(`${x},${(CY - h).toFixed(2)}`);
    bottom.push(`${x},${(CY + h).toFixed(2)}`);
  }
  return {
    top: `M${top.join(" L")}`,
    bottom: `M${bottom.join(" L")}`,
    body: `M${top.join(" L")} L${bottom.reverse().join(" L")} Z`,
    at,
  };
}

/**
 * Silhueta do "tubo" de um PC: cada trecho tem a largura da pontuação
 * da peça, e o trecho mais estreito (o gargalo) fica quente.
 */
export default function TubeProfile({
  id,
  scores,
  bottleneck,
}: {
  id: string;
  scores: Record<PartKey, number>;
  bottleneck: PartKey;
}) {
  const values = PART_ORDER.map((k) => scores[k]);
  const { top, bottom, body, at } = profile(values);
  const neckIndex = PART_ORDER.indexOf(bottleneck);
  const neckX = stageX(neckIndex);
  const gradientId = `heat-${id}`;
  const spread = 0.16;
  const neckT = neckX / W;

  return (
    <div className={styles.profile}>
      <svg
        className={styles.svg}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0"
            x2={W}
            y1="0"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset={Math.max(0, neckT - spread)}
              stopColor="var(--heat)"
              stopOpacity="0"
            />
            <stop offset={neckT} stopColor="var(--heat)" stopOpacity="1" />
            <stop
              offset={Math.min(1, neckT + spread)}
              stopColor="var(--heat)"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        <path d={body} className={styles.body} />
        <path d={top} className={styles.wall} />
        <path d={bottom} className={styles.wall} />
        <path d={top} className={styles.hot} stroke={`url(#${gradientId})`} />
        <path
          d={bottom}
          className={styles.hot}
          stroke={`url(#${gradientId})`}
        />

        {PART_ORDER.map((key, i) => {
          const x = stageX(i);
          const h = at(x);
          return (
            <line
              key={key}
              x1={x}
              x2={x}
              y1={CY - h}
              y2={CY + h}
              className={i === neckIndex ? styles.ringHot : styles.ring}
            />
          );
        })}

        <line x1="0" x2="0" y1="0" y2={H} className={styles.scan} />
      </svg>

      <ol className={styles.legend} aria-hidden="true">
        {PART_ORDER.map((key) => (
          <li key={key} data-neck={key === bottleneck || undefined}>
            {key.toUpperCase()}
            <span>{scores[key]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
