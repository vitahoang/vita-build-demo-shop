import { products, type Product } from "./products";

export type SortOption = "default" | "price-asc" | "price-desc";

export type CatalogOptions = {
  /** Case-insensitive text to look for in the product name. */
  query?: string;
  /** A category name; empty or "all" means every category. */
  category?: string;
  sort?: SortOption;
};

export const categories: string[] = [...new Set(products.map((p) => p.category))].sort();

export function filterProducts(
  list: Product[],
  { query = "", category = "all", sort = "default" }: CatalogOptions,
): Product[] {
  const needle = query.trim().toLowerCase();
  const result = list.filter(
    (p) =>
      (!needle || p.name.toLowerCase().includes(needle)) &&
      (!category || category === "all" || p.category === category),
  );
  if (sort === "price-asc") return result.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") return result.sort((a, b) => b.price - a.price);
  return result;
}
