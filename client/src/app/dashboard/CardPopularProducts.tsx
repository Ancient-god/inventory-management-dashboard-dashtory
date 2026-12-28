import { useGetDashboardMetricsQuery } from "@/state/api";
import ProductImage from "@/app/(components)/ProductImage";
import { currency } from "@/lib/inventory";

export default function CardPopularProducts() {
  const { data, isLoading } = useGetDashboardMetricsQuery();
  return <article className="min-w-0 rounded-2xl bg-slate-50 p-5 shadow-sm text-slate-900">
    <h2 className="text-lg font-semibold">Highest-stock products</h2>
    <p className="text-xs text-slate-500">Ranked by units on hand, not sales.</p>
    {isLoading ? <p className="mt-4">Loading…</p> : <div className="mt-4 max-h-[330px] overflow-auto divide-y">{(data?.popularProducts ?? []).map(p => <div key={p.productId} className="flex items-center gap-3 py-3"><ProductImage key={p.name} name={p.name} size={44} /><div className="min-w-0 flex-1"><p className="break-words font-medium">{p.name}</p><p className="text-xs text-slate-500">{currency(p.price)}</p></div><span className="shrink-0 font-semibold">{p.stockQuantity.toLocaleString("en-IN")} units</span></div>)}</div>}
  </article>;
}
