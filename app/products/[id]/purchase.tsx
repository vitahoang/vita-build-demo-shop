"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/app/cart-context";
export function AddToCart({ id, stock }: { id: string; stock: number }) {
  const { add, lines } = useCart();
  const inCart = lines.find((x) => x.id === id)?.quantity ?? 0;
  const [added, setAdded] = useState(false);
  return (
    <div className="purchase-actions">
      <button
        className="button primary"
        disabled={inCart >= stock}
        onClick={() => {
          add(id);
          setAdded(true);
        }}
      >
        Add to cart
      </button>
      {added && (
        <p role="status">
          Added to cart. <Link href="/cart">View cart</Link>
        </p>
      )}
    </div>
  );
}
