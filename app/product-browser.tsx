"use client";
import Link from "next/link";
import { useState } from "react";
import { categories, filterProducts, type SortOption } from "@/lib/catalog";
import { formatPrice } from "@/lib/pricing";
import { products } from "@/lib/products";

export function ProductBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortOption>("default");
  const visible = filterProducts(products, { query, category, sort });

  const reset = () => {
    setQuery("");
    setCategory("all");
    setSort("default");
  };

  return (
    <>
      <div className="product-controls">
        <label className="control control-search">
          <span>Search</span>
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="control">
          <span>Category</span>
          <select
            aria-label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>Sort by</span>
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
          >
            <option value="default">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>
      {visible.length === 0 ? (
        <div className="empty-state" role="status">
          <h3>No products found</h3>
          <p>Try a different name or category, or clear your filters.</p>
          <button type="button" className="button primary" onClick={reset}>
            Clear filters
          </button>
        </div>
      ) : (
        <ul aria-label="Products" className="product-list">
          {visible.map((p) => (
            <li key={p.id}>
              <Link className="product-link" href={`/products/${p.id}`}>
                <div className={`product-art ${p.tone}`} aria-hidden="true">
                  <span>{p.icon}</span>
                </div>
                <div className="product-copy">
                  <h3>{p.name}</h3>
                  <span>{formatPrice(p.price)}</span>
                </div>
                <p>{p.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
