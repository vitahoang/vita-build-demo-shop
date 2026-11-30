import { describe, expect, it } from "vitest";
import { categories, filterProducts } from "./catalog";
import { products } from "./products";

const ids = (list: { id: string }[]) => list.map((p) => p.id);

describe("product data", () => {
  it("gives every product a category", () => {
    for (const p of products) expect(p.category.length).toBeGreaterThan(0);
  });

  it("lists each used category once, in alphabetical order", () => {
    expect(categories).toEqual([...new Set(products.map((p) => p.category))].sort());
    expect(categories.length).toBeGreaterThan(1);
  });
});

describe("filterProducts", () => {
  it("returns every product, in the original order, with no options", () => {
    expect(ids(filterProducts(products, {}))).toEqual(ids(products));
  });

  it("does not mutate the input list", () => {
    const before = ids(products);
    filterProducts(products, { sort: "price-desc" });
    expect(ids(products)).toEqual(before);
  });

  describe("search", () => {
    it("matches the product name", () => {
      expect(ids(filterProducts(products, { query: "mug" }))).toEqual(["stoneware-mug"]);
    });

    it("ignores letter case", () => {
      expect(ids(filterProducts(products, { query: "MuG" }))).toEqual(["stoneware-mug"]);
      expect(ids(filterProducts(products, { query: "OAK SERVING" }))).toEqual(["oak-board"]);
    });

    it("ignores leading and trailing spaces", () => {
      expect(ids(filterProducts(products, { query: "  mug  " }))).toEqual(["stoneware-mug"]);
    });

    it("treats a blank query as no search", () => {
      expect(filterProducts(products, { query: "   " })).toHaveLength(products.length);
    });

    it("matches only the name, not the description", () => {
      // "morning" only appears in the mug description.
      expect(filterProducts(products, { query: "morning" })).toEqual([]);
    });

    it("returns nothing when no name matches", () => {
      expect(filterProducts(products, { query: "teapot" })).toEqual([]);
    });
  });

  describe("category filter", () => {
    it("keeps only products of that category", () => {
      for (const category of categories) {
        const result = filterProducts(products, { category });
        expect(result.length).toBeGreaterThan(0);
        expect(result.every((p) => p.category === category)).toBe(true);
        expect(result).toHaveLength(products.filter((p) => p.category === category).length);
      }
    });

    it("treats an empty or 'all' category as no filter", () => {
      expect(filterProducts(products, { category: "" })).toHaveLength(products.length);
      expect(filterProducts(products, { category: "all" })).toHaveLength(products.length);
    });

    it("returns nothing for an unknown category", () => {
      expect(filterProducts(products, { category: "Furniture" })).toEqual([]);
    });
  });

  describe("sort by price", () => {
    it("sorts from low to high", () => {
      const prices = filterProducts(products, { sort: "price-asc" }).map((p) => p.price);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
      expect(prices[0]).toBe(1600);
      expect(prices.at(-1)).toBe(5800);
    });

    it("sorts from high to low", () => {
      const prices = filterProducts(products, { sort: "price-desc" }).map((p) => p.price);
      expect(prices).toEqual([...prices].sort((a, b) => b - a));
      expect(prices[0]).toBe(5800);
    });

    it("keeps the original order for equal prices", () => {
      const tied = [
        { ...products[0], id: "a", price: 100 },
        { ...products[0], id: "b", price: 100 },
        { ...products[0], id: "c", price: 50 },
      ];
      expect(ids(filterProducts(tied, { sort: "price-asc" }))).toEqual(["c", "a", "b"]);
      expect(ids(filterProducts(tied, { sort: "price-desc" }))).toEqual(["a", "b", "c"]);
    });
  });

  describe("combined", () => {
    it("applies search, category and sort together", () => {
      const drinkware = filterProducts(products, { category: "Drinkware" });
      expect(drinkware.length).toBeGreaterThan(1);
      const result = filterProducts(products, {
        query: "a",
        category: "Drinkware",
        sort: "price-desc",
      });
      expect(result.every((p) => p.category === "Drinkware")).toBe(true);
      expect(result.every((p) => p.name.toLowerCase().includes("a"))).toBe(true);
      expect(ids(result)).toEqual(ids(result.toSorted((x, y) => y.price - x.price)));
    });

    it("returns nothing when the search does not match the chosen category", () => {
      expect(filterProducts(products, { query: "mug", category: "Textiles" })).toEqual([]);
    });
  });
});
