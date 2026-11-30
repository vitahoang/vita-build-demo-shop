/** Stock at or below this level is shown as "Only N left". */
export const LOW_STOCK_THRESHOLD = 5;

export type StockStatus = {
  kind: "out" | "low" | "in";
  label: string;
};

export function stockStatus(stock: number): StockStatus {
  if (stock <= 0) return { kind: "out", label: "Out of stock" };
  if (stock <= LOW_STOCK_THRESHOLD)
    return { kind: "low", label: `Only ${stock} left` };
  return { kind: "in", label: "In stock" };
}

/** The largest quantity that can be in a cart for a product with this stock. */
export function clampToStock(stock: number, quantity: number): number {
  return Math.min(quantity, Math.max(stock, 0));
}
