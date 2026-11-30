export const TRIMS = {
  "5x8": { width: 5, height: 8, wordsPerPage: 250, label: "5 × 8 in" },
  "5.5x8.5": { width: 5.5, height: 8.5, wordsPerPage: 280, label: "5.5 × 8.5 in" },
  "6x9": { width: 6, height: 9, wordsPerPage: 300, label: "6 × 9 in" },
} as const;

export const PAPERS = {
  cream: { thickness: 0.0025, label: "Cream 60 lb" },
  white: { thickness: 0.002252, label: "White 50 lb" },
} as const;

export const BINDINGS = {
  paperback: { label: "Perfect-bound paperback", base: 1.95 },
  hardcover: { label: "Case laminate hardcover", base: 7.5 },
  coil: { label: "Coil bound", base: 3.4 },
} as const;

export type TrimId = keyof typeof TRIMS;
export type PaperId = keyof typeof PAPERS;
export type BindingId = keyof typeof BINDINGS;
export type InteriorId = "bw" | "color";

export type PrintRequest = {
  title: string;
  author: string;
  trim: TrimId;
  binding: BindingId;
  paper: PaperId;
  interior: InteriorId;
  quantity: number;
  words: number;
};

export type PrintQuote = {
  rateCard: "folio-press-2026";
  currency: "usd";
  title: string;
  author: string;
  trim: TrimId;
  trimLabel: string;
  widthIn: number;
  heightIn: number;
  binding: BindingId;
  bindingLabel: string;
  paper: PaperId;
  paperLabel: string;
  interior: InteriorId;
  words: number;
  pages: number;
  wordsPerPage: number;
  spineIn: number;
  unitUsd: number;
  quantity: number;
  printUsd: number;
  shippingUsd: number;
  totalUsd: number;
  note: string;
};

const PAGE_COST: Record<InteriorId, number> = { bw: 0.015, color: 0.049 };

export function quotePrint(input: PrintRequest): PrintQuote {
  const trim = TRIMS[input.trim];
  const paper = PAPERS[input.paper];
  const binding = BINDINGS[input.binding];
  let pages = Math.ceil(Math.max(0, input.words) / trim.wordsPerPage);
  if (pages % 2 === 1) pages += 1;
  if (pages < 24) pages = 24;
  const unit = cents(binding.base + pages * PAGE_COST[input.interior]);
  const printUsd = cents(unit * input.quantity);
  const shippingUsd = cents(4.25 + 0.35 * input.quantity);
  let spine = pages * paper.thickness;
  if (input.binding === "hardcover") spine += 0.17;
  return {
    rateCard: "folio-press-2026",
    currency: "usd",
    title: input.title,
    author: input.author,
    trim: input.trim,
    trimLabel: trim.label,
    widthIn: trim.width,
    heightIn: trim.height,
    binding: input.binding,
    bindingLabel: binding.label,
    paper: input.paper,
    paperLabel: paper.label,
    interior: input.interior,
    words: input.words,
    pages,
    wordsPerPage: trim.wordsPerPage,
    spineIn: Math.round(spine * 1000) / 1000,
    unitUsd: unit,
    quantity: input.quantity,
    printUsd,
    shippingUsd,
    totalUsd: cents(printUsd + shippingUsd),
    note: "Folio Press rate card. This quote is calculated here. A production plant is not connected, so the ticket stays on your desk.",
  };
}

export function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function parsePrintBody(body: unknown, wordsFromText?: number): { ok: true; value: PrintRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Send a JSON object." };
  const record = body as Record<string, unknown>;
  const trim = record.trim;
  const binding = record.binding;
  const paper = record.paper;
  const interior = record.interior;
  if (trim !== "5x8" && trim !== "5.5x8.5" && trim !== "6x9") {
    return { ok: false, error: "Trim must be 5x8, 5.5x8.5, or 6x9." };
  }
  if (binding !== "paperback" && binding !== "hardcover" && binding !== "coil") {
    return { ok: false, error: "Binding must be paperback, hardcover, or coil." };
  }
  if (paper !== "cream" && paper !== "white") return { ok: false, error: "Paper must be cream or white." };
  if (interior !== "bw" && interior !== "color") return { ok: false, error: "Interior must be bw or color." };
  const quantity = record.quantity;
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 200) {
    return { ok: false, error: "Quantity must be a whole number from 1 to 200." };
  }
  const words = wordsFromText ?? record.words;
  if (typeof words !== "number" || !Number.isFinite(words) || words < 0 || words > 2_000_000) {
    return { ok: false, error: "Words must be a number from 0 to 2,000,000, or send manuscript text." };
  }
  const title = typeof record.title === "string" ? record.title.trim().slice(0, 200) : "";
  const author = typeof record.author === "string" ? record.author.trim().slice(0, 200) : "";
  if (!title) return { ok: false, error: "Title is required." };
  return {
    ok: true,
    value: {
      title,
      author: author || "Author",
      trim,
      binding,
      paper,
      interior,
      quantity,
      words: Math.round(words),
    },
  };
}
