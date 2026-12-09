/**
 * FlowField — o "tubo" animado do Onde Gargala.
 *
 * O PC é desenhado como um tubo por onde passam partículas (quadros, dados).
 * Cada peça é uma estação ao longo do tubo. Um estreitamento (o gargalo)
 * passeia entre as estações enquanto o usuário ainda não pediu a análise:
 * é literalmente a pergunta "onde gargala?".
 *
 * As partículas andam mais devagar onde o tubo é mais estreito, então elas
 * se acumulam ali e esquentam de cor — o congestionamento aparece sozinho,
 * sem precisar ser desenhado.
 *
 * Tudo é calculado em coordenadas do eixo do tubo (s = ao longo, c = através)
 * e projetado para horizontal (desktop) ou vertical (celular).
 */

export type Orientation = "horizontal" | "vertical";

export const SCAN_MS = 1500;

type RGB = readonly [number, number, number];

const FLOW: RGB = [143, 227, 208];
const HEAT: RGB = [255, 90, 31];
const PAPER: RGB = [236, 232, 223];

const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

type Particle = {
  s: number;
  u: number;
  phase: number;
  speed: number;
  size: number;
};

/** Ordem em que o gargalo "procura" entre as estações no modo ocioso. */
const WANDER_ORDER = [1, 3, 0, 2, 3, 1, 2, 0];
const WANDER_DWELL = 2.6;

export class FlowField {
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private orientation: Orientation = "horizontal";
  private stages: number[] = [];
  private filled: boolean[] = [false, false, false, false];
  private active: number | null = null;
  private particles: Particle[] = [];

  private neckS = 0;
  private neckV = 0;
  private neckDepth = 0;
  private wanderStep = 0;
  private wanderClock = 0;

  private level = 0.3;
  private time = 0;
  private scanAt = -1;
  private raf = 0;
  private last = 0;
  private running = false;
  private readonly reduced: boolean;

  constructor(
    private canvas: HTMLCanvasElement,
    options: { reducedMotion: boolean },
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponível");
    this.ctx = ctx;
    this.reduced = options.reducedMotion;
    // No modo reduzido não há intro nem passeio: começa já pronto.
    if (this.reduced) {
      this.time = 10;
      this.neckDepth = 0.5;
    }
  }

  /* ------------------------------------------------------------------ API */

  resize(width: number, height: number, dpr: number) {
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.orientation = height > width ? "vertical" : "horizontal";
    this.seedParticles();
    if (this.stages.length === 0) this.stages = this.defaultStages();
    this.neckS = this.stages[WANDER_ORDER[this.wanderStep] ?? 0] ?? 0;
    this.renderIfStill();
  }

  setStages(positions: number[]) {
    if (positions.length === 0) return;
    this.stages = positions;
    this.renderIfStill();
  }

  setFilled(filled: boolean[]) {
    this.filled = filled;
    this.renderIfStill();
  }

  setActive(index: number | null) {
    this.active = index;
    this.renderIfStill();
  }

  scan() {
    this.scanAt = this.time;
    if (this.reduced) {
      // Sem animação: só um quadro com o tubo "aberto".
      this.renderIfStill();
    }
  }

  start() {
    if (this.reduced) {
      this.renderIfStill();
      return;
    }
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.step(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.stop();
    this.particles = [];
  }

  /* ------------------------------------------------------------ Geometria */

  private get axisLength() {
    return this.orientation === "horizontal" ? this.width : this.height;
  }

  private get crossSize() {
    return this.orientation === "horizontal" ? this.height : this.width;
  }

  /** Meia-largura "normal" do tubo. */
  private get baseHalf() {
    return this.orientation === "horizontal"
      ? Math.min(this.crossSize * 0.3, 74)
      : this.crossSize * 0.26;
  }

  /** Centro do tubo no eixo transversal (o tubo fica deslocado da borda das estações). */
  private get center() {
    return this.orientation === "horizontal"
      ? this.crossSize * 0.44
      : this.crossSize * 0.42;
  }

  private get neckSigma() {
    return Math.max(this.baseHalf * 1.15, this.axisLength * 0.055);
  }

  private defaultStages() {
    const L = this.axisLength;
    return [0.125, 0.375, 0.625, 0.875].map((t) => t * L);
  }

  /** 0..1 — quanto o ponto s está "apertado" pelo gargalo. */
  private pinch(s: number) {
    const d = (s - this.neckS) / this.neckSigma;
    return Math.exp(-d * d);
  }

  private halfWidth(s: number) {
    const W = this.baseHalf;
    const L = this.axisLength;
    const edge = Math.min(s, L - s);
    const flare = clamp(1 - edge / (W * 2.4), 0, 1);
    const flareAmount = this.orientation === "horizontal" ? 0.85 : 0.35;
    return (
      W *
      (1 + flare * flare * flareAmount) *
      (1 - this.neckDepth * this.pinch(s))
    );
  }

  /** Converte (s ao longo, c através) para (x, y) do canvas. */
  private point(s: number, c: number): [number, number] {
    return this.orientation === "horizontal" ? [s, c] : [c, s];
  }

  /* ------------------------------------------------------------- Simulação */

  private seedParticles() {
    const L = this.axisLength;
    const count = Math.round(clamp(L * 0.42, 90, 460));
    this.particles = Array.from({ length: count }, () => ({
      s: Math.random() * L,
      u: (Math.random() * 2 - 1) * 0.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.75 + Math.random() * 0.5,
      size: 0.8 + Math.random() * 1.1,
    }));
  }

  private get scanProgress() {
    if (this.scanAt < 0) return -1;
    const t = (this.time - this.scanAt) / (SCAN_MS / 1000);
    return t >= 1 ? -1 : t;
  }

  private step(dt: number) {
    this.time += dt;
    const L = this.axisLength;
    if (L <= 0) return;

    // Quanto mais peças preenchidas, mais "vivo" fica o fluxo.
    const filledCount = this.filled.filter(Boolean).length;
    const targetLevel = 0.3 + 0.7 * (filledCount / this.filled.length);
    this.level += (targetLevel - this.level) * Math.min(1, dt * 2.5);

    // O gargalo passeia entre as estações.
    this.wanderClock += dt;
    if (this.wanderClock > WANDER_DWELL) {
      this.wanderClock = 0;
      this.wanderStep = (this.wanderStep + 1) % WANDER_ORDER.length;
    }
    const target = this.stages[WANDER_ORDER[this.wanderStep]] ?? L / 2;
    const k = 14;
    const damping = 2 * Math.sqrt(k);
    this.neckV += (k * (target - this.neckS) - damping * this.neckV) * dt;
    this.neckS += this.neckV * dt;

    // Enquanto se move ou durante a leitura, o aperto afrouxa.
    const moving = clamp(Math.abs(this.neckV) / (L * 0.5), 0, 1);
    const scanning = this.scanProgress >= 0;
    const intro = easeOutCubic(clamp(this.time / 1.6, 0, 1));
    const targetDepth = scanning ? 0.05 : (0.58 - 0.3 * moving) * intro;
    this.neckDepth += (targetDepth - this.neckDepth) * Math.min(1, dt * 4);

    const base = L / 5.5;
    for (const p of this.particles) {
      const open = 1 - this.neckDepth * this.pinch(p.s);
      const v =
        base * p.speed * Math.pow(open, 1.7) * (0.55 + 0.45 * this.level);
      p.s += v * dt;
      if (p.s > L) {
        p.s -= L;
        p.u = (Math.random() * 2 - 1) * 0.9;
      }
    }
  }

  /* ---------------------------------------------------------------- Desenho */

  private renderIfStill() {
    if (!this.running && this.width > 0) this.draw();
  }

  private draw() {
    const { ctx } = this;
    const L = this.axisLength;
    const C0 = this.center;
    ctx.clearRect(0, 0, this.width, this.height);
    if (L <= 0) return;

    const reveal = this.reduced ? 1 : easeInOut(clamp(this.time / 1.3, 0, 1));
    const visibleL = L * reveal;
    const neckT = clamp(this.neckS / L, 0, 1);
    const spread = clamp((this.neckSigma * 2.2) / L, 0.02, 0.4);

    this.drawBody(visibleL, C0, neckT, spread);
    this.drawStages(C0, reveal);
    this.drawParticles(visibleL, C0);
    this.drawScan(C0);
  }

  private axisGradient(stops: [number, string][]) {
    const [x1, y1] = this.point(this.axisLength, 0);
    const g = this.ctx.createLinearGradient(0, 0, x1, y1);
    for (const [t, color] of stops) g.addColorStop(clamp(t, 0, 1), color);
    return g;
  }

  private drawBody(
    visibleL: number,
    C0: number,
    neckT: number,
    spread: number,
  ) {
    const { ctx } = this;
    const step = 4;
    const top: [number, number][] = [];
    const bottom: [number, number][] = [];
    for (let s = 0; s <= visibleL; s += step) {
      const hw = this.halfWidth(s);
      top.push(this.point(s, C0 - hw));
      bottom.push(this.point(s, C0 + hw));
    }
    if (top.length < 2) return;

    // Corpo do tubo
    ctx.beginPath();
    ctx.moveTo(...top[0]);
    for (const p of top) ctx.lineTo(...p);
    for (let i = bottom.length - 1; i >= 0; i--) ctx.lineTo(...bottom[i]);
    ctx.closePath();
    ctx.fillStyle = this.axisGradient([
      [0, rgba(PAPER, 0)],
      [0.08, rgba(PAPER, 0.025)],
      [neckT - spread, rgba(PAPER, 0.025)],
      [neckT, rgba(HEAT, 0.07 * (this.neckDepth / 0.58))],
      [neckT + spread, rgba(PAPER, 0.025)],
      [0.92, rgba(PAPER, 0.025)],
      [1, rgba(PAPER, 0)],
    ]);
    ctx.fill();

    const strokeWall = (
      pts: [number, number][],
      style: CanvasGradient,
      width: number,
    ) => {
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (const p of pts) ctx.lineTo(...p);
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    const wall = this.axisGradient([
      [0, rgba(PAPER, 0)],
      [0.07, rgba(PAPER, 0.24)],
      [0.93, rgba(PAPER, 0.24)],
      [1, rgba(PAPER, 0)],
    ]);
    strokeWall(top, wall, 1);
    strokeWall(bottom, wall, 1);

    // Brilho quente nas paredes do gargalo
    const heatAlpha = clamp(this.neckDepth / 0.58, 0, 1);
    const hot = this.axisGradient([
      [neckT - spread * 1.4, rgba(HEAT, 0)],
      [neckT, rgba(HEAT, 0.9 * heatAlpha)],
      [neckT + spread * 1.4, rgba(HEAT, 0)],
    ]);
    ctx.save();
    ctx.shadowColor = rgba(HEAT, 0.6 * heatAlpha);
    ctx.shadowBlur = 14;
    strokeWall(top, hot, 1.5);
    strokeWall(bottom, hot, 1.5);
    ctx.restore();
  }

  private drawStages(C0: number, reveal: number) {
    const { ctx } = this;
    const L = this.axisLength;
    const edge = this.crossSize;

    this.stages.forEach((s, i) => {
      if (s > L * reveal) return;
      const hw = this.halfWidth(s);
      const filled = this.filled[i];
      const active = this.active === i;

      // Anel transversal: tracejado se a peça ainda não foi informada.
      ctx.beginPath();
      ctx.moveTo(...this.point(s, C0 - hw));
      ctx.lineTo(...this.point(s, C0 + hw));
      ctx.setLineDash(filled ? [] : [2, 5]);
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.strokeStyle = active
        ? rgba(PAPER, 0.9)
        : filled
          ? rgba(FLOW, 0.55)
          : rgba(PAPER, 0.2);
      ctx.stroke();

      // Fio até a borda, onde a estação do formulário continua o traço.
      ctx.beginPath();
      ctx.moveTo(...this.point(s, C0 + hw + 6));
      ctx.lineTo(...this.point(s, edge));
      ctx.setLineDash(filled || active ? [] : [1, 4]);
      ctx.strokeStyle = active
        ? rgba(PAPER, 0.7)
        : filled
          ? rgba(FLOW, 0.4)
          : rgba(PAPER, 0.16);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // Nó na parede
      const [nx, ny] = this.point(s, C0 + hw);
      const pulse =
        active && !this.reduced ? 1 + Math.sin(this.time * 6) * 0.25 : 1;
      ctx.beginPath();
      ctx.arc(nx, ny, 3.5 * pulse, 0, Math.PI * 2);
      if (filled || active) {
        ctx.fillStyle = active ? rgba(PAPER, 1) : rgba(FLOW, 1);
        ctx.fill();
      } else {
        ctx.fillStyle = "#0c0d0f";
        ctx.fill();
        ctx.strokeStyle = rgba(PAPER, 0.35);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (active) {
        ctx.beginPath();
        ctx.arc(nx, ny, 9 * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(PAPER, 0.25);
        ctx.stroke();
      }
    });
  }

  private drawParticles(visibleL: number, C0: number) {
    const { ctx } = this;
    const n = this.particles.length;
    const shown = n * this.level;
    const W = this.baseHalf;
    const base = this.axisLength / 5.5;
    const scanT = this.scanProgress;
    const scanS = scanT >= 0 ? easeInOut(scanT) * this.axisLength : -1e9;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    for (let i = 0; i < n; i++) {
      const alphaIn = clamp(shown - i, 0, 1);
      if (alphaIn <= 0) continue;
      const p = this.particles[i];
      if (p.s > visibleL) continue;

      const pin = this.pinch(p.s) * (this.neckDepth / 0.58);
      const open = 1 - this.neckDepth * this.pinch(p.s);
      const v = base * p.speed * Math.pow(open, 1.7);
      const len = clamp(v * 0.05, 1.2, 16);
      const wobble = this.reduced
        ? 0
        : Math.sin(this.time * 1.8 + p.phase) * 0.05;
      const u = clamp(p.u + wobble, -0.95, 0.95);

      const s0 = Math.max(0, p.s - len);
      const [x0, y0] = this.point(s0, C0 + u * this.halfWidth(s0));
      const [x1, y1] = this.point(p.s, C0 + u * this.halfWidth(p.s));

      const edge = Math.min(p.s, this.axisLength - p.s);
      const fade = clamp(edge / (W * 1.6), 0, 1);
      const nearScan = clamp(1 - Math.abs(p.s - scanS) / 40, 0, 1);

      const color =
        nearScan > 0
          ? mix(mix(FLOW, HEAT, clamp(pin, 0, 1)), PAPER, nearScan)
          : mix(FLOW, HEAT, clamp(Math.pow(pin, 0.8), 0, 1));
      const alpha = alphaIn * fade * (0.45 + 0.45 * pin + 0.5 * nearScan);

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = rgba(color, Math.min(1, alpha));
      ctx.lineWidth = p.size;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawScan(C0: number) {
    const t = this.scanProgress;
    if (t < 0) return;
    const { ctx } = this;
    const s = easeInOut(t) * this.axisLength;
    const hw = this.halfWidth(s) + 14;
    const fade = Math.sin(t * Math.PI);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(...this.point(s, C0 - hw));
    ctx.lineTo(...this.point(s, C0 + hw));
    ctx.strokeStyle = rgba(PAPER, 0.85 * fade);
    ctx.shadowColor = rgba(FLOW, 0.9);
    ctx.shadowBlur = 18;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}
