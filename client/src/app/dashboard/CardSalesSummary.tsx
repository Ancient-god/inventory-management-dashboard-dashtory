import { useGetDashboardMetricsQuery } from "@/state/api";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { currency } from "@/lib/inventory";

export default function CardSalesSummary() {
  const { data, isLoading } = useGetDashboardMetricsQuery();
  const rows = [...(data?.salesSummary ?? [])].sort((a,b) => a.date.localeCompare(b.date));
  return <article className="min-w-0 rounded-2xl bg-slate-50 p-5 shadow-sm text-slate-900">
    <h2 className="text-lg font-semibold">Sales summary</h2><p className="text-xs text-slate-500">Latest {rows.length} recorded summaries</p>
    {isLoading ? <p>Loading…</p> : <><p className="my-4 text-2xl font-bold">{currency(rows.reduce((sum, x) => sum+x.totalValue, 0))}</p>
    {rows.length ? <ResponsiveContainer width="100%" height={248}><BarChart data={rows}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tickFormatter={d => new Date(d).toLocaleDateString("en-IN", {month:"short", day:"numeric"})} tick={{fontSize:11}} /><YAxis tickFormatter={v => new Intl.NumberFormat("en-IN",{notation:"compact"}).format(v)} tick={{fontSize:11}} /><Tooltip formatter={(v: number) => currency(v)} labelFormatter={d => new Date(d).toLocaleDateString("en-IN")} /><Bar dataKey="totalValue" name="Sales" fill="#2563eb" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer> : <p>No sales summaries recorded.</p>}</>}
  </article>;
}
