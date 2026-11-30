import { ProductBrowser } from "./product-browser";
export default function Home() {
  return (
    <main className="container">
      <section className="hero">
        <div>
          <h1>Kettle & Co.</h1>
          <p>Simple objects, made for the moments you make time for.</p>
        </div>
        <div className="hero-mark" aria-hidden="true">
          ☕
        </div>
      </section>
      <section>
        <div className="section-heading">
          <h2>Everyday favorites</h2>
          <p>Made to be used, kept, and enjoyed.</p>
        </div>
        <ProductBrowser />
      </section>
    </main>
  );
}
