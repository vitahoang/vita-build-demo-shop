import { describe, expect, it } from "vitest";
import { products } from "./products";
import { clampToStock, LOW_STOCK_THRESHOLD, stockStatus } from "./stock";

describe("stockStatus", () => {
  it("is out of stock at 0", () => {
    expect(stockStatus(0)).toEqual({ kind: "out", label: "Out of stock" });
  });

  it("shows how many are left when stock is low", () => {
    expect(stockStatus(1)).toEqual({ kind: "low", label: "Only 1 left" });
    expect(stockStatus(3)).toEqual({ kind: "low", label: "Only 3 left" });
    expect(stockStatus(LOW_STOCK_THRESHOLD)).toEqual({
      kind: "low",
      label: `Only ${LOW_STOCK_THRESHOLD} left`,
    });
  });

  it("is in stock above the low-stock threshold", () => {
    expect(stockStatus(LOW_STOCK_THRESHOLD + 1)).toEqual({
      kind: "in",
      label: "In stock",
    });
    expect(stockStatus(40)).toEqual({ kind: "in", label: "In stock" });
  });
});

describe("clampToStock", () => {
  it("never allows more than the stock", () => {
    expect(clampToStock(3, 10)).toBe(3);
    expect(clampToStock(3, 3)).toBe(3);
    expect(clampToStock(3, 2)).toBe(2);
  });

  it("allows nothing when the product is out of stock", () => {
    expect(clampToStock(0, 1)).toBe(0);
  });
});

describe("product stock data", () => {
  it("gives every product a whole, non-negative stock count", () => {
    for (const p of products) {
      expect(Number.isInteger(p.stock)).toBe(true);
      expect(p.stock).toBeGreaterThanOrEqual(0);
    }
  });

  it("covers out-of-stock, low and plenty levels", () => {
    const kinds = new Set(products.map((p) => stockStatus(p.stock).kind));
    expect(kinds).toEqual(new Set(["out", "low", "in"]));
  });
});
