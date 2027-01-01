import { useGetDashboardMetricsQuery } from "@/state/api";
import { aggregateExpenses } from "../expenses/expenseFilters";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

const CardExpenseSummary = () => {
  const { data: dashboardMetrics, isLoading, isError } = useGetDashboardMetricsQuery();

  const expenseSummary = dashboardMetrics?.expenseSummary[0];

  const expenseByCategorySummary =
    dashboardMetrics?.expenseByCategorySummary || [];

  const expenseCategories = aggregateExpenses(expenseByCategorySummary, "All", "", "")
    .map(({ name, amount, color }) => ({ name, value: amount, color }));

  const totalExpenses = expenseCategories.reduce(
    (acc, category: { value: number }) => acc + category.value,
    0
  );
  const formattedTotalExpenses = totalExpenses.toFixed(2);

  return (
    <div className="row-span-3 bg-white shadow-md rounded-2xl flex flex-col justify-between">
      {isLoading ? (
        <div className="m-5">Loading...</div>
      ) : isError ? (
        <div className="m-5 text-red-500">Failed to fetch expense data</div>
      ) : (
        <>
          {/* HEADER */}
          <div>
            <h2 className="text-lg font-semibold mb-2 px-7 pt-5">
              Latest Expense Summary
            </h2>
            <hr />
          </div>
          {/* BODY */}
          {expenseCategories.length === 0 ? (
            <p className="px-7 py-5 text-sm text-gray-500">No category breakdown for the latest summary.</p>
          ) : (
          <div className="xl:flex justify-between pr-7">
            {/* CHART */}
            <div className="relative basis-3/5">
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie
                    data={expenseCategories}
                    innerRadius={50}
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                  >
                    {expenseCategories.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center basis-2/5">
                <span className="block text-xs text-gray-500">Category total</span>
                <span className="font-bold text-xl">
                ₹{formattedTotalExpenses}
                </span>
              </div>
            </div>
            {/* LABELS */}
            <ul className="flex flex-col justify-around items-center xl:items-start py-5 gap-3">
              {expenseCategories.map((entry, index) => (
                <li
                  key={`legend-${index}`}
                  className="flex items-center text-xs"
                >
                  <span
                    className="mr-2 w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  ></span>
                  {entry.name}
                </li>
              ))}
            </ul>
          </div>
          )}
          {/* FOOTER */}
          <div>
            <hr />
            {expenseSummary && (
              <div className="mt-3 flex justify-between items-center px-7 mb-4">
                <div className="pt-2">
                  <p className="text-sm">
                    Reported total:{" "}
                    <span className="font-semibold">
                    ₹{expenseSummary.totalExpenses.toFixed(2)}
                    </span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CardExpenseSummary;
