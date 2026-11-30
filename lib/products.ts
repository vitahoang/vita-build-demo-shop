export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  icon: string;
  tone: string;
  /** Units on hand. */
  stock: number;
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
    stock: 12,
  },
  {
    id: "linen-napkins",
    name: "Linen napkins",
    price: 1800,
    description: "Everyday linen, made to last. Set of two.",
    icon: "▧",
    tone: "linen",
    stock: 4,
  },
  {
    id: "glass-carafe",
    name: "Glass carafe",
    price: 3800,
    description: "Lightweight clear glass for the table.",
    icon: "◌",
    tone: "glass",
    stock: 0,
  },
  {
    id: "taper-candles",
    name: "Taper candles",
    price: 1600,
    description: "A little light for any evening. Set of two.",
    icon: "♢",
    tone: "candle",
    stock: 5,
  },
  {
    id: "oak-board",
    name: "Oak serving board",
    price: 4600,
    description: "Solid oak, softly rounded for sharing.",
    icon: "▱",
    tone: "oak",
    stock: 20,
  },
  {
    id: "cotton-throw",
    name: "Cotton throw",
    price: 5800,
    description: "A soft layer for slower days.",
    icon: "▤",
    tone: "cotton",
    stock: 1,
  },
];
export const getProduct = (id: string) => products.find((p) => p.id === id);
