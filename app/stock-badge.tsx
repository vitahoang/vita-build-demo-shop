import { stockStatus } from "@/lib/stock";
export function StockBadge({ stock }: { stock: number }) {
  const { kind, label } = stockStatus(stock);
  return <p className={`stock ${kind}`}>{label}</p>;
}
