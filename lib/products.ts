import type { Review } from "./reviews";

export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  icon: string;
  tone: string;
  /** Sample reviews that ship with the data; reviews added in the browser are stored separately. */
  reviews?: Review[];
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
    reviews: [
      { id: "mug-1", name: "Linh", rating: 5, comment: "Lovely weight in the hand and the glaze is beautiful.", date: "2025-03-12" },
      { id: "mug-2", name: "Tom", rating: 4, comment: "Keeps coffee warm. A little smaller than I expected.", date: "2025-02-03" },
      { id: "mug-3", name: "Priya", rating: 4, comment: "Great everyday mug.", date: "2025-01-20" },
    ],
  },
  {
    id: "linen-napkins",
    name: "Linen napkins",
    price: 1800,
    description: "Everyday linen, made to last. Set of two.",
    icon: "▧",
    tone: "linen",
    reviews: [
      { id: "napkins-1", name: "Hana", rating: 5, comment: "Soft after the first wash and they look great on the table.", date: "2025-03-02" },
      { id: "napkins-2", name: "Marcus", rating: 3, comment: "Nice linen but they wrinkle easily.", date: "2025-01-28" },
    ],
  },
  {
    id: "glass-carafe",
    name: "Glass carafe",
    price: 3800,
    description: "Lightweight clear glass for the table.",
    icon: "◌",
    tone: "glass",
    reviews: [
      { id: "carafe-1", name: "Elena", rating: 5, comment: "Elegant and easy to clean.", date: "2025-02-18" },
    ],
  },
  {
    id: "taper-candles",
    name: "Taper candles",
    price: 1600,
    description: "A little light for any evening. Set of two.",
    icon: "♢",
    tone: "candle",
    reviews: [
      { id: "candles-1", name: "Ben", rating: 4, comment: "Burn evenly and smell of nothing, which is what I wanted.", date: "2025-03-05" },
      { id: "candles-2", name: "Chloe", rating: 5, comment: "Perfect for dinner parties.", date: "2025-02-11" },
    ],
  },
  {
    id: "oak-board",
    name: "Oak serving board",
    price: 4600,
    description: "Solid oak, softly rounded for sharing.",
    icon: "▱",
    tone: "oak",
    reviews: [
      { id: "board-1", name: "Diego", rating: 5, comment: "Sturdy and beautifully finished.", date: "2025-03-09" },
      { id: "board-2", name: "Sara", rating: 2, comment: "Lovely board but it arrived with a small scratch.", date: "2025-02-25" },
      { id: "board-3", name: "Kenji", rating: 4, comment: "Great for cheese nights.", date: "2025-01-14" },
      { id: "board-4", name: "Amira", rating: 5, comment: "Looks even better in person.", date: "2024-12-30" },
    ],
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
