import Link from "next/link";
import { notFound } from "next/navigation";
import { getFrequentlyBoughtTogether, getProduct, products } from "@/lib/products";
import { formatPrice } from "@/lib/pricing";
import { AddSuggestionToCart, AddToCart } from "./purchase";
export function generateStaticParams() {
  return products.map(({ id }) => ({ id }));
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const p = getProduct(id);
  if (!p) notFound();
  const together = getFrequentlyBoughtTogether(p.id);
  return (
    <main className="container product-page">
      <Link className="back-link" href="/">
        All products
      </Link>
      <div className="product-detail">
        <div className={`product-art detail-art ${p.tone}`} aria-hidden="true">
          <span>{p.icon}</span>
        </div>
        <div className="detail-copy">
          <h1>{p.name}</h1>
          <p className="detail-price">{formatPrice(p.price)}</p>
          <p>{p.description}</p>
          <AddToCart id={p.id} />
        </div>
      </div>
      {together.length > 0 && (
        <section aria-labelledby="together-heading" className="together">
          <h2 id="together-heading">Frequently bought together</h2>
          <ul className="together-list">
            {together.map((s) => (
              <li key={s.id}>
                <Link href={`/products/${s.id}`}>
                  <div
                    className={`product-art ${s.tone}`}
                    data-testid="suggestion-art"
                    aria-hidden="true"
                  >
                    <span>{s.icon}</span>
                  </div>
                </Link>
                <div className="product-copy">
                  <h3>
                    <Link href={`/products/${s.id}`}>{s.name}</Link>
                  </h3>
                  <span>{formatPrice(s.price)}</span>
                </div>
                <AddSuggestionToCart id={s.id} name={s.name} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
