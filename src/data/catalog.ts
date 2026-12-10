export type BodyKey = "hatch" | "sedan" | "suv" | "pickup";
export type FilmKey = "polyester" | "carbon" | "nanocarbon" | "ceramic" | "hybrid";
export type PaintKey = "grafite" | "areia" | "oliva";

export interface Film {
  key: FilmKey;
  name: string;
  short: string;
  tech: string;
  ir: number;
  uv: number;
  tser: number;
  warranty: number;
  basePrice: number;
  tone: string;
  sheen: string;
  blurb: string;
  best: string;
  rank: string;
}

export interface Body {
  key: BodyKey;
  name: string;
  example: string;
  multiplier: number;
}

export const FILMS: Film[] = [
  {
    key: "polyester",
    name: "Poliéster",
    short: "PET",
    tech: "Poliéster tingido",
    ir: 22,
    uv: 99,
    tser: 32,
    warranty: 3,
    basePrice: 390,
    tone: "#2a1c13",
    sheen: "#8a6a4b",
    blurb:
      "A camada de entrada. Escurece bem, protege do UV e cumpre o básico com honestidade.",
    best: "Uso urbano, orçamento curto.",
    rank: "01 / ENTRADA",
  },
  {
    key: "carbon",
    name: "Carbono",
    short: "C",
    tech: "Carbono disperso",
    ir: 46,
    uv: 99,
    tser: 46,
    warranty: 5,
    basePrice: 590,
    tone: "#1c1a17",
    sheen: "#6f6a5f",
    blurb:
      "Cor estável e leitura neutra. O carbono segura o calor sem interferir em sinal, GPS ou tag.",
    best: "Quem quer preto de verdade, sem virar roxo.",
    rank: "02 / ESSENCIAL",
  },
  {
    key: "nanocarbon",
    name: "Nano Carbono",
    short: "NC",
    tech: "Nanopartículas de carbono",
    ir: 64,
    uv: 99,
    tser: 56,
    warranty: 7,
    basePrice: 790,
    tone: "#171714",
    sheen: "#5c5d55",
    blurb:
      "Partícula menor, dispersão mais fina. Mais rejeição de infravermelho com acabamento fosco profundo.",
    best: "Sol forte, dia inteiro na rua.",
    rank: "03 / PERFORMANCE",
  },
  {
    key: "ceramic",
    name: "Nano Cerâmica",
    short: "NC+",
    tech: "Óxidos cerâmicos nano",
    ir: 89,
    uv: 99.9,
    tser: 71,
    warranty: 10,
    basePrice: 1190,
    tone: "#141817",
    sheen: "#7d8a80",
    blurb:
      "A referência térmica. Rejeita infravermelho sem metal, mantém a cor e não interfere em nada.",
    best: "Conforto real no Brasil, sem escurecer demais.",
    rank: "04 / PREMIUM",
  },
  {
    key: "hybrid",
    name: "Híbrida",
    short: "H",
    tech: "Cerâmica + carbono",
    ir: 94,
    uv: 99.9,
    tser: 77,
    warranty: 10,
    basePrice: 1590,
    tone: "#101615",
    sheen: "#8fa39a",
    blurb:
      "Camadas alternadas de cerâmica e carbono. O topo da curva: máxima rejeição, cor imóvel.",
    best: "Carro premium, longas viagens, vidro panorâmico.",
    rank: "05 / ASSINATURA",
  },
];

export const BODIES: Body[] = [
  { key: "hatch", name: "Hatch", example: "Onix · Polo · HB20", multiplier: 1 },
  { key: "sedan", name: "Sedan", example: "Corolla · Civic · Virtus", multiplier: 1.12 },
  { key: "suv", name: "SUV", example: "Compass · Creta · Tiggo", multiplier: 1.28 },
  { key: "pickup", name: "Picape", example: "Hilux · Ranger · S10", multiplier: 1.36 },
];

export const PAINTS: { key: PaintKey; name: string; hex: string }[] = [
  { key: "grafite", name: "Grafite", hex: "#24261f" },
  { key: "areia", name: "Areia", hex: "#d6c9ad" },
  { key: "oliva", name: "Oliva", hex: "#4a512f" },
];

export const VLTS = [5, 20, 35, 50, 70] as const;
export type Vlt = (typeof VLTS)[number];

export const VLT_INFO: Record<Vlt, { g: string; note: string }> = {
  5: { g: "G5", note: "Quase opaco. Privacidade máxima, uso fora da norma." },
  20: { g: "G20", note: "Escuro, com leitura externa. Fora do mínimo traseiro." },
  35: { g: "G35", note: "O mais escuro dentro da norma para vidros traseiros." },
  50: { g: "G50", note: "Escurecimento leve, boa leitura à noite." },
  70: { g: "G70", note: "Transparência legal para para-brisa e dianteiras." },
};

export function formatBRL(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

export function estimatePrice(film: Film, body: Body) {
  return Math.round((film.basePrice * body.multiplier) / 10) * 10;
}

export const WHATSAPP = "5511999999999";
export const STUDIO_EMAIL = "atelie@sombra.studio";
