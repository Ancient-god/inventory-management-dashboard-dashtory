export type ExpenseEntry = {
  category: string;
  amount: string;
  date: string;
};

export type ExpenseTotal = {
  name: string;
  amount: number;
  color: string;
};

const colors = ["#00C49F", "#0088FE", "#FFBB28", "#A78BFA", "#F97316"];

// The same category retains its color when the date range changes.
function colorForCategory(category: string) {
  let hash = 0;
  for (const char of category) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return colors[hash % colors.length];
}

export function aggregateExpenses(
  expenses: ExpenseEntry[],
  selectedCategory: string,
  startDate: string,
  endDate: string
): ExpenseTotal[] {
  if (startDate && endDate && startDate > endDate) return [];
  const totals = new Map<string, number>();

  for (const expense of expenses) {
    if (selectedCategory !== "All" && expense.category !== selectedCategory) continue;
    const date = new Date(expense.date);
    if (Number.isNaN(date.getTime())) continue;
    const day = date.toISOString().slice(0, 10);
    if ((startDate && day < startDate) || (endDate && day > endDate)) continue;

    const amount = Number(expense.amount);
    if (!expense.amount.trim() || !Number.isFinite(amount)) continue;
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + amount);
  }

  return Array.from(totals, ([name, amount]) => ({
    name,
    amount,
    color: colorForCategory(name),
  }));
}
