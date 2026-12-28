import { useGetDashboardMetricsQuery } from "@/state/api";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { currency } from "@/lib/inventory";
const colors = ["#2563eb","#059669","#f59e0b","#7c3aed","#64748b"];
export default function CardExpenseSummary() {
  const { data, isLoading } = useGetDashboardMetricsQuery();
  const latest = data?.expenseSummary[0];
  const sums = new Map<string, number>();
  for (const row of data?.expenseByCategorySummary ?? []) {
    const amount = Number(row.amount);
    if (Number.isFinite(amount)) sums.set(row.category, (sums.get(row.category) ?? 0) + amount);
  }
  const rows = [...sums].map(([name,value]) => ({name,value}));
  return <article className="min-w-0 rounded-2xl bg-slate-50 p-5 shadow-sm text-slate-900">
    <h2 className="text-lg font-semibold">Expense summary</h2><p className="text-xs text-slate-500">Latest reported total and recent category records</p>
    {isLoading ? <p>Loading…</p> : <><p className="my-4 text-2xl font-bold">{latest ? currency(latest.totalExpenses) : "No data"}</p>
    {rows.length ? <><ResponsiveContainer width="100%" height={190}><PieChart><Pie data={rows} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78}>{rows.map((row,index)=><Cell key={row.name} fill={colors[index%colors.length]}/>)}</Pie><Tooltip formatter={(v:number)=>currency(v)}/></PieChart></ResponsiveContainer><ul className="space-y-2">{rows.map((row,index)=><li key={row.name} className="flex justify-between gap-2 text-sm"><span><span className="mr-2 inline-block h-2 w-2 rounded-full" style={{backgroundColor:colors[index%colors.length]}}/>{row.name}</span><strong>{currency(row.value)}</strong></li>)}</ul></> : <p>No expense categories recorded.</p>}</>}
  </article>;
}
