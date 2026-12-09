"use client";

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
} from "react";
import { ArrowRight } from "lucide-react";
import { FlowField, SCAN_MS } from "./flowField";
import PinchWord from "./PinchWord";
import styles from "./FlowBench.module.css";

type FieldKey = "cpu" | "gpu" | "ram" | "psu";
type FormData = Record<FieldKey, string>;

type Station = {
  key: FieldKey;
  index: string;
  kind: string;
  label: string;
  placeholder?: string;
  required: boolean;
};

const STATIONS: Station[] = [
  {
    key: "cpu",
    index: "01",
    kind: "CPU",
    label: "Processador",
    placeholder: "Ryzen 5 5600",
    required: true,
  },
  {
    key: "gpu",
    index: "02",
    kind: "GPU",
    label: "Placa de vídeo",
    placeholder: "RTX 3060",
    required: true,
  },
  { key: "ram", index: "03", kind: "RAM", label: "Memória", required: true },
  {
    key: "psu",
    index: "04",
    kind: "PSU",
    label: "Fonte",
    placeholder: "600",
    required: false,
  },
];

const RAM_OPTIONS = ["4", "8", "16", "32", "64"];

const EMPTY: FormData = { cpu: "", gpu: "", ram: "", psu: "" };

type Status =
  | { kind: "idle" }
  | { kind: "missing"; fields: string[] }
  | { kind: "scanning" }
  | { kind: "done" };

export default function FlowBench() {
  const [data, setData] = useState<FormData>(EMPTY);
  const [active, setActive] = useState<number | null>(null);
  const [errors, setErrors] = useState<FieldKey[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const pipeRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const anchorsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const fieldRefs = useRef<Partial<Record<FieldKey, HTMLInputElement | null>>>(
    {},
  );
  const engineRef = useRef<FlowField | null>(null);

  const filled = STATIONS.map((s) => data[s.key].trim() !== "");
  const filledCount = filled.filter(Boolean).length;

  // Cria o motor do tubo, mede as estações e pausa quando sai da tela.
  useEffect(() => {
    const canvas = canvasRef.current;
    const pipe = pipeRef.current;
    if (!canvas || !pipe) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const engine = new FlowField(canvas, { reducedMotion: reduced });
    engineRef.current = engine;

    // Mede pelo layout (offsetLeft/Top), não pelo retângulo na tela:
    // assim as animações de entrada (transform) não desalinham o tubo.
    const rig = pipe.parentElement;
    const offsetWithin = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      let node: HTMLElement | null = el;
      while (node && node !== rig) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return { x, y };
    };

    const measure = () => {
      const width = pipe.offsetWidth;
      const height = pipe.offsetHeight;
      if (width === 0 || height === 0 || !rig) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      engine.resize(width, height, dpr);
      const horizontal = width >= height;
      const origin = offsetWithin(pipe);
      const stages = anchorsRef.current.map((el) => {
        if (!el) return 0;
        const at = offsetWithin(el);
        return horizontal
          ? at.x + el.offsetWidth / 2 - origin.x
          : at.y + el.offsetHeight / 2 - origin.y;
      });
      engine.setStages(stages);
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(pipe);
    if (rig) resizeObserver.observe(rig);

    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) engine.start();
      else engine.stop();
    });
    visibility.observe(pipe);

    measure();
    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      resizeObserver.disconnect();
      visibility.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setFilled(
      STATIONS.map((s) => data[s.key].trim() !== ""),
    );
  }, [data]);

  useEffect(() => {
    engineRef.current?.setActive(active);
  }, [active]);

  useEffect(() => {
    if (status.kind !== "scanning") return;
    const timer = window.setTimeout(() => setStatus({ kind: "done" }), SCAN_MS);
    return () => window.clearTimeout(timer);
  }, [status.kind]);

  const update = (key: FieldKey, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => prev.filter((k) => k !== key));
    if (status.kind !== "idle" && status.kind !== "scanning") {
      setStatus({ kind: "idle" });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missing = STATIONS.filter(
      (s) => s.required && data[s.key].trim() === "",
    );

    if (missing.length > 0) {
      setErrors(missing.map((s) => s.key));
      setStatus({
        kind: "missing",
        fields: missing.map((s) => s.label.toLowerCase()),
      });
      const first = missing[0].key;
      if (first === "ram") {
        document.getElementById("ram-16")?.focus();
      } else {
        fieldRefs.current[first]?.focus();
      }
      return;
    }

    setErrors([]);
    setStatus({ kind: "scanning" });
    engineRef.current?.scan();
    // TODO: ligar ao motor de cálculo do gargalo.
    console.log("Dados enviados:", data);
  };

  const trackFocus = (index: number) => ({
    onFocus: () => setActive(index),
    onBlur: (event: FocusEvent<HTMLLIElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setActive((current) => (current === index ? null : current));
      }
    },
  });

  return (
    <section className={styles.bench} aria-labelledby="bench-title">
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <span className={styles.signal} aria-hidden="true" />
          diagnóstico de gargalo
        </p>
        <h1 id="bench-title" className={styles.title}>
          <span className={styles.titleLead}>Onde o seu PC</span>
          <PinchWord text="gargala?" className={styles.titleWord} />
        </h1>
        <p className={styles.lede}>
          Digite suas peças direto no fluxo. Mostramos onde o desempenho trava e
          quais peças alargam esse ponto sem brigar com o resto do setup.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.rig}>
          <div ref={pipeRef} className={styles.pipe} aria-hidden="true">
            <canvas ref={canvasRef} className={styles.canvas} />
          </div>

          <ol className={styles.stations}>
            {STATIONS.map((station, i) => {
              const isFilled = filled[i];
              const hasError = errors.includes(station.key);
              return (
                <li
                  key={station.key}
                  className={styles.station}
                  data-filled={isFilled || undefined}
                  data-active={active === i || undefined}
                  data-error={hasError || undefined}
                  {...trackFocus(i)}
                >
                  <span
                    ref={(el) => {
                      anchorsRef.current[i] = el;
                    }}
                    className={styles.anchor}
                    aria-hidden="true"
                  />
                  <div className={styles.stationBody}>
                    <p className={styles.stationHead} aria-hidden="true">
                      <span className={styles.stationIndex}>
                        {station.index}
                      </span>
                      <span className={styles.stationKind}>{station.kind}</span>
                    </p>

                    {station.key === "ram" ? (
                      <fieldset className={styles.chips}>
                        <legend className={styles.label}>
                          {station.label}
                          <span className={styles.unit}>GB</span>
                        </legend>
                        <div className={styles.chipRow}>
                          {RAM_OPTIONS.map((value) => (
                            <label key={value} className={styles.chip}>
                              <input
                                id={`ram-${value}`}
                                type="radio"
                                name="ram"
                                value={value}
                                checked={data.ram === value}
                                onChange={(e) => update("ram", e.target.value)}
                              />
                              <span>{value === "64" ? "64+" : value}</span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    ) : (
                      <>
                        <label htmlFor={station.key} className={styles.label}>
                          {station.label}
                          {!station.required && (
                            <span className={styles.optional}>opcional</span>
                          )}
                        </label>
                        <div className={styles.field}>
                          <input
                            ref={(el) => {
                              fieldRefs.current[station.key] = el;
                            }}
                            id={station.key}
                            name={station.key}
                            type={station.key === "psu" ? "number" : "text"}
                            inputMode={
                              station.key === "psu" ? "numeric" : undefined
                            }
                            min={station.key === "psu" ? 200 : undefined}
                            step={station.key === "psu" ? 50 : undefined}
                            autoComplete="off"
                            spellCheck={false}
                            placeholder={station.placeholder}
                            value={data[station.key]}
                            onChange={(e) =>
                              update(station.key, e.target.value)
                            }
                            aria-invalid={hasError || undefined}
                            className={styles.input}
                          />
                          {station.key === "psu" && (
                            <span className={styles.suffix} aria-hidden="true">
                              W
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className={styles.dock}>
          <button
            type="submit"
            className={styles.submit}
            data-scanning={status.kind === "scanning" || undefined}
          >
            <span className={styles.meter} aria-hidden="true">
              {filled.map((on, i) => (
                <span key={i} data-on={on || undefined} />
              ))}
            </span>
            <span className={styles.submitLabel}>Encontrar o gargalo</span>
            <span className={styles.submitCount} aria-hidden="true">
              {filledCount}/4
            </span>
            <ArrowRight
              size={18}
              strokeWidth={1.75}
              className={styles.submitArrow}
              aria-hidden="true"
            />
          </button>

          <p className={styles.status} role="status" data-kind={status.kind}>
            {status.kind === "idle" &&
              "Cruzamos benchmarks reais de jogos e trabalho, com ajuda de IA."}
            {status.kind === "missing" &&
              `Falta preencher: ${status.fields.join(", ")}.`}
            {status.kind === "scanning" && "Lendo o fluxo…"}
            {status.kind === "done" &&
              "Fluxo lido. O diagnóstico detalhado chega na próxima versão."}
          </p>
        </div>
      </form>
    </section>
  );
}
