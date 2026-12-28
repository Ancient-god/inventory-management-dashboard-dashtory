"use client";

import { useGetProductsQuery, useGetDashboardMetricsQuery } from "@/state/api";
import { inventoryMetrics, currency } from "@/lib/inventory";
import { Package, Boxes, IndianRupee, AlertTriangle } from "lucide-react";
import CardExpenseSummary from "./CardExpenseSummary";
import CardPopularProducts from "./CardPopularProducts";
import CardPurchaseSummary from "./CardPurchaseSummary";
import CardSalesSummary from "./CardSalesSummary";
import Link from "next/link";

export default function Dashboard() {
  const { data: products, isError, isLoading, refetch } = useGetProductsQuery();
  const { isError: summariesFailed } = useGetDashboardMetricsQuery();
  const metrics = products ? inventoryMetrics(products) : null;
  const cards = metrics ? [
    { label: "Active SKUs", value: metrics.skus.toLocaleString("en-IN"), icon: Package, note: "Catalogue items" },
    { label: "Units on hand", value: metrics.units.toLocaleString("en-IN"), icon: Boxes, note: "Across all products" },
    { label: "Retail stock value", value: currency(metrics.retailValue), icon: IndianRupee, note: "List price × quantity, not cost" },
    { label: "Needs attention", value: String(metrics.low + metrics.out), icon: AlertTriangle, note: metrics.low + " low · " + metrics.out + " out of stock" },
  ] : [];
  return <main className="space-y-6 pb-8">
    <header className="flex flex-wrap justify-between gap-3 items-end"><div><p className="text-xs font-semibold uppercase tracking-widest text-blue-600">Dashtory · Inventory intelligence</p><h1 className="mt-1 text-3xl font-bold">Operations overview</h1><p className="mt-1 text-slate-500">Stock health, catalogue value and transaction summaries.</p></div><Link href="/products" className="rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white">Manage products</Link></header>
    {isLoading && <p>Loading stock metrics…</p>}
    {isError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">Stock data unavailable. <button className="underline" onClick={refetch}>Retry</button></p>}
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({label, value, icon: Icon, note}) => <article key={label} className="min-w-0 rounded-2xl bg-slate-50 p-5 shadow-sm text-slate-900"><div className="flex items-center justify-between gap-2 text-slate-500"><h2>{label}</h2><Icon size={20} className="text-blue-600" /></div><p className="mt-3 break-words text-2xl font-bold">{value}</p><p className="mt-2 text-xs text-slate-500">{note}</p></article>)}</section>
    {summariesFailed ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">Historical summaries unavailable.</p> : <section className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2"><CardPopularProducts /><CardSalesSummary /><CardPurchaseSummary /><CardExpenseSummary /></section>}
  </main>;
}
