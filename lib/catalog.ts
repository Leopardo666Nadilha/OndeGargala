/**
 * Catálogo de PCs montados.
 *
 * ATENÇÃO: dados de teste, só para validar o layout. Nomes, textos, preços
 * e pontuações são fictícios e devem ser trocados pelos dados reais.
 */

export type CategoryId = "entrada" | "custo-beneficio" | "high-end";

export type Category = {
  id: CategoryId;
  label: string;
  meta: string;
};

export const CATEGORIES: Category[] = [
  { id: "entrada", label: "Entrada", meta: "até R$ 3 mil" },
  { id: "custo-beneficio", label: "Custo-benefício", meta: "equilíbrio" },
  { id: "high-end", label: "High end", meta: "4K" },
];

export type PartKey = "cpu" | "gpu" | "ram" | "psu";

export const PART_LABELS: Record<PartKey, string> = {
  cpu: "CPU",
  gpu: "GPU",
  ram: "RAM",
  psu: "Fonte",
};

export const PART_ORDER: PartKey[] = ["cpu", "gpu", "ram", "psu"];

export type Build = {
  id: string;
  code: string;
  name: string;
  category: CategoryId;
  price: number;
  blurb: string;
  parts: Record<PartKey, string>;
  /** 0–100: quanto cada trecho "deixa passar". O menor é o gargalo. */
  scores: Record<PartKey, number>;
};

export const BUILDS: Build[] = [
  {
    id: "faisca-1080",
    code: "PC-001",
    name: "Faísca 1080",
    category: "entrada",
    price: 2799,
    blurb: "Texto de exemplo para testar o layout com uma descrição curta.",
    parts: {
      cpu: "Ryzen 5 5500",
      gpu: "RX 6600",
      ram: "16 GB DDR4",
      psu: "550 W",
    },
    scores: { cpu: 58, gpu: 62, ram: 55, psu: 60 },
  },
  {
    id: "ponto-de-partida",
    code: "PC-002",
    name: "Ponto de Partida",
    category: "entrada",
    price: 2390,
    blurb:
      "Lorem ipsum em português: um parágrafo um pouco mais longo para ver como o card se comporta quando a descrição quebra em várias linhas.",
    parts: {
      cpu: "Core i3-12100F",
      gpu: "RTX 3050",
      ram: "8 GB DDR4",
      psu: "500 W",
    },
    scores: { cpu: 70, gpu: 52, ram: 30, psu: 55 },
  },
  {
    id: "lan-house",
    code: "PC-003",
    name: "Lan House",
    category: "entrada",
    price: 1990,
    blurb: "Descrição provisória. Troque por um texto de verdade depois.",
    parts: {
      cpu: "Ryzen 5 4500",
      gpu: "GTX 1650",
      ram: "16 GB DDR4",
      psu: "450 W",
    },
    scores: { cpu: 50, gpu: 34, ram: 55, psu: 50 },
  },
  {
    id: "primeiro-quadro",
    code: "PC-004",
    name: "Primeiro Quadro",
    category: "entrada",
    price: 2950,
    blurb: "Mais um texto qualquer só para ocupar espaço no card de teste.",
    parts: {
      cpu: "Core i5-12400F",
      gpu: "RX 6500 XT",
      ram: "16 GB DDR4",
      psu: "500 W",
    },
    scores: { cpu: 72, gpu: 40, ram: 58, psu: 52 },
  },
  {
    id: "vazao-media",
    code: "PC-005",
    name: "Vazão Média",
    category: "custo-beneficio",
    price: 4890,
    blurb: "Frase de exemplo com tamanho médio para conferir o alinhamento.",
    parts: {
      cpu: "Ryzen 5 7600",
      gpu: "RTX 4060",
      ram: "32 GB DDR5",
      psu: "650 W",
    },
    scores: { cpu: 78, gpu: 70, ram: 75, psu: 72 },
  },
  {
    id: "corredor",
    code: "PC-006",
    name: "Corredor",
    category: "custo-beneficio",
    price: 4290,
    blurb: "Texto aleatório.",
    parts: {
      cpu: "Core i5-13400F",
      gpu: "RX 7600",
      ram: "16 GB DDR5",
      psu: "600 W",
    },
    scores: { cpu: 74, gpu: 66, ram: 60, psu: 64 },
  },
  {
    id: "meio-de-campo",
    code: "PC-007",
    name: "Meio de Campo",
    category: "custo-beneficio",
    price: 5690,
    blurb:
      "Outro parágrafo de teste, mais comprido, para garantir que cards com alturas diferentes continuem alinhados na grade.",
    parts: {
      cpu: "Ryzen 7 5700X3D",
      gpu: "RTX 4060 Ti",
      ram: "32 GB DDR4",
      psu: "650 W",
    },
    scores: { cpu: 84, gpu: 76, ram: 74, psu: 58 },
  },
  {
    id: "fluxo-continuo",
    code: "PC-008",
    name: "Fluxo Contínuo",
    category: "custo-beneficio",
    price: 5190,
    blurb: "Descrição de exemplo número oito, sem nenhum significado real.",
    parts: {
      cpu: "Ryzen 5 5600",
      gpu: "RX 7700 XT",
      ram: "16 GB DDR4",
      psu: "650 W",
    },
    scores: { cpu: 60, gpu: 82, ram: 62, psu: 70 },
  },
  {
    id: "canal-aberto",
    code: "PC-009",
    name: "Canal Aberto",
    category: "high-end",
    price: 12900,
    blurb: "Texto de preenchimento para o primeiro PC da faixa mais cara.",
    parts: {
      cpu: "Ryzen 7 7800X3D",
      gpu: "RTX 4080 Super",
      ram: "32 GB DDR5",
      psu: "850 W",
    },
    scores: { cpu: 96, gpu: 92, ram: 88, psu: 90 },
  },
  {
    id: "represa",
    code: "PC-010",
    name: "Represa",
    category: "high-end",
    price: 19490,
    blurb:
      "Um texto propositalmente longo para testar o limite do card: quanto mais linhas, mais fácil perceber se algo empurra o preço para fora do lugar.",
    parts: {
      cpu: "Core i9-14900K",
      gpu: "RTX 4090",
      ram: "64 GB DDR5",
      psu: "1000 W",
    },
    scores: { cpu: 95, gpu: 99, ram: 96, psu: 88 },
  },
  {
    id: "torre-fria",
    code: "PC-011",
    name: "Torre Fria",
    category: "high-end",
    price: 14300,
    blurb: "Exemplo curto.",
    parts: {
      cpu: "Ryzen 9 7950X",
      gpu: "RX 7900 XTX",
      ram: "32 GB DDR5",
      psu: "850 W",
    },
    scores: { cpu: 97, gpu: 90, ram: 86, psu: 80 },
  },
  {
    id: "vertente-4k",
    code: "PC-012",
    name: "Vertente 4K",
    category: "high-end",
    price: 10790,
    blurb: "Mais uma descrição de teste para fechar a grade com doze itens.",
    parts: {
      cpu: "Core i7-14700K",
      gpu: "RTX 4070 Ti Super",
      ram: "32 GB DDR5",
      psu: "750 W",
    },
    scores: { cpu: 90, gpu: 84, ram: 85, psu: 70 },
  },
];

export function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}

export function getCategory(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)!;
}

export function getBuilds(category?: CategoryId) {
  return category ? BUILDS.filter((b) => b.category === category) : BUILDS;
}

/** Peça com a menor pontuação: o gargalo do PC. */
export function bottleneckOf(build: Build): PartKey {
  return PART_ORDER.reduce((low, key) =>
    build.scores[key] < build.scores[low] ? key : low,
  );
}

/** 100 = todas as peças no mesmo nível. */
export function balanceOf(build: Build) {
  const values = PART_ORDER.map((k) => build.scores[k]);
  return 100 - (Math.max(...values) - Math.min(...values));
}

const BRL = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

export function formatPrice(value: number) {
  return BRL.format(value);
}
