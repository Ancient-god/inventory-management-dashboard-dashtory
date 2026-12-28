import { useGetDashboardMetricsQuery } from "@/state/api";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { currency } from "@/lib/inventory";

export default function CardPurchaseSummary() {
  const { data, isLoading } = useGetDashboardMetricsQuery();
  const rows = [...(data?.purchaseSummary ?? [])].sort((a,b) => a.date.localeCompare(b.date));
  const latest = rows[rows.length-1];
  return <article className="min-w-0 rounded-2xl bg-slate-50 p-5 shadow-sm text-slate-900">
    <h2 className="text-lg font-semibold">Purchase summary</h2><p className="text-xs text-slate-500">Most recent recorded period</p>
    {isLoading ? <p>Loading…</p> : <><p className="my-4 text-2xl font-bold">{latest ? currency(latest.totalPurchased) : "No data"}</p>
    {rows.length ? <ResponsiveContainer width="100%" height={248}><AreaChart data={rows}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tickFormatter={d => new Date(d).toLocaleDateString("en-IN",{month:"short",day:"numeric"})} tick={{fontSize:11}} /><YAxis tickFormatter={v => new Intl.NumberFormat("en-IN",{notation:"compact"}).format(v)} tick={{fontSize:11}} /><Tooltip formatter={(v: number)=> currency(v)} labelFormatter={d=>new Date(d).toLocaleDateString("en-IN")} /><Area dataKey="totalPurchased" name="Purchases" type="monotone" stroke="#7c3aed" fill="#ddd6fe" /></AreaChart></ResponsiveContainer> : <p>No purchase summaries recorded.</p>}</>}
  </article>;
}
