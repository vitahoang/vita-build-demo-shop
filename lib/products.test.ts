import { describe, expect, it } from "vitest";
import {
  getFrequentlyBoughtTogether,
  products,
  type Product,
} from "./products";

const item = (id: string, boughtTogether?: string[]): Product => ({
  id,
  name: id,
  price: 100,
  description: "",
  icon: "x",
  tone: "clay",
  boughtTogether,
});

describe("getFrequentlyBoughtTogether", () => {
  it("returns the declared products for a product that has suggestions", () => {
    const result = getFrequentlyBoughtTogether("linen-napkins");
    expect(result.map((p) => p.id)).toEqual(["stoneware-mug", "taper-candles"]);
  });

  it("returns an empty list when the product has no suggestions", () => {
    expect(getFrequentlyBoughtTogether("cotton-throw")).toEqual([]);
  });

  it("returns an empty list for an unknown product", () => {
    expect(getFrequentlyBoughtTogether("nope")).toEqual([]);
  });

  it("shows at most 3 suggestions", () => {
    const catalog = [
      item("a", ["b", "c", "d", "e"]),
      item("b"),
      item("c"),
      item("d"),
      item("e"),
    ];
    expect(getFrequentlyBoughtTogether("a", catalog).map((p) => p.id)).toEqual([
      "b",
      "c",
      "d",
    ]);
  });

  it("never suggests the product being viewed", () => {
    const catalog = [item("a", ["a", "b"]), item("b")];
    expect(getFrequentlyBoughtTogether("a", catalog).map((p) => p.id)).toEqual([
      "b",
    ]);
  });

  it("skips unknown ids and duplicates before applying the limit", () => {
    const catalog = [
      item("a", ["ghost", "b", "b", "c", "d", "e"]),
      item("b"),
      item("c"),
      item("d"),
      item("e"),
    ];
    expect(getFrequentlyBoughtTogether("a", catalog).map((p) => p.id)).toEqual([
      "b",
      "c",
      "d",
    ]);
  });

  it("only references products that exist and never itself in the sample data", () => {
    const ids = new Set(products.map((p) => p.id));
    for (const p of products) {
      for (const other of p.boughtTogether ?? []) {
        expect(ids.has(other)).toBe(true);
        expect(other).not.toBe(p.id);
      }
    }
  });
});
