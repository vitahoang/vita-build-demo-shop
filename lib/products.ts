export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  icon: string;
  tone: string;
  /** Ids of products suggested as "Frequently bought together". */
  boughtTogether?: string[];
};
export const products: Product[] = [
  {
    id: "stoneware-mug",
    name: "Stoneware mug",
    price: 2400,
    description:
      "A quiet start to the morning. Hand-finished stoneware with a soft glaze.",
    icon: "☕",
    tone: "clay",
    boughtTogether: ["linen-napkins", "glass-carafe", "oak-board", "taper-candles"],
  },
  {
    id: "linen-napkins",
    name: "Linen napkins",
    price: 1800,
    description: "Everyday linen, made to last. Set of two.",
    icon: "▧",
    tone: "linen",
    boughtTogether: ["stoneware-mug", "taper-candles"],
  },
  {
    id: "glass-carafe",
    name: "Glass carafe",
    price: 3800,
    description: "Lightweight clear glass for the table.",
    icon: "◌",
    tone: "glass",
    boughtTogether: ["stoneware-mug", "oak-board"],
  },
  {
    id: "taper-candles",
    name: "Taper candles",
    price: 1600,
    description: "A little light for any evening. Set of two.",
    icon: "♢",
    tone: "candle",
    boughtTogether: ["linen-napkins", "stoneware-mug"],
  },
  {
    id: "oak-board",
    name: "Oak serving board",
    price: 4600,
    description: "Solid oak, softly rounded for sharing.",
    icon: "▱",
    tone: "oak",
    boughtTogether: ["stoneware-mug", "glass-carafe"],
  },
  {
    id: "cotton-throw",
    name: "Cotton throw",
    price: 5800,
    description: "A soft layer for slower days.",
    icon: "▤",
    tone: "cotton",
  },
];
export const getProduct = (id: string) => products.find((p) => p.id === id);

export const MAX_FREQUENTLY_BOUGHT_TOGETHER = 3;

/** Suggested products for `id`: known, unique, never `id` itself, at most 3. */
export function getFrequentlyBoughtTogether(
  id: string,
  catalog: Product[] = products,
): Product[] {
  const ids = catalog.find((p) => p.id === id)?.boughtTogether ?? [];
  const seen = new Set<string>([id]);
  const result: Product[] = [];
  for (const other of ids) {
    const product = catalog.find((p) => p.id === other);
    if (!product || seen.has(other)) continue;
    seen.add(other);
    result.push(product);
  }
  return result.slice(0, MAX_FREQUENTLY_BOUGHT_TOGETHER);
}
