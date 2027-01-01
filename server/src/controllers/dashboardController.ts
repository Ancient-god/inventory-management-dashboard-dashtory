import { Request, Response } from "express";
import {
  ExpenseByCategory,
  ExpenseSummary,
  Prisma,
  PrismaClient,
  Products,
  PurchaseSummary,
  SalesSummary,
} from "@prisma/client";

const prisma = new PrismaClient();

type DashboardStore = {
  products: { findMany(args: Prisma.ProductsFindManyArgs): Promise<Products[]> };
  salesSummary: { findMany(args: Prisma.SalesSummaryFindManyArgs): Promise<SalesSummary[]> };
  purchaseSummary: { findMany(args: Prisma.PurchaseSummaryFindManyArgs): Promise<PurchaseSummary[]> };
  expenseSummary: { findMany(args: Prisma.ExpenseSummaryFindManyArgs): Promise<ExpenseSummary[]> };
  expenseByCategory: { findMany(args: Prisma.ExpenseByCategoryFindManyArgs): Promise<ExpenseByCategory[]> };
};

export async function loadDashboardMetrics(store: DashboardStore = prisma) {
  const [popularProducts, salesSummary, purchaseSummary, expenseSummary] = await Promise.all([
    store.products.findMany({ take: 15, orderBy: { stockQuantity: "desc" } }),
    store.salesSummary.findMany({ take: 5, orderBy: { date: "desc" } }),
    store.purchaseSummary.findMany({ take: 5, orderBy: { date: "desc" } }),
    store.expenseSummary.findMany({ take: 5, orderBy: { date: "desc" } }),
  ]);

  // Keep the category chart aligned with the same latest summary shown in the card.
  // Query every category linked to that summary, rather than five arbitrary rows.
  const expenseByCategorySummaryRaw = expenseSummary.length
    ? await store.expenseByCategory.findMany({
        where: { expenseSummaryId: expenseSummary[0].expenseSummaryId },
        orderBy: { date: "desc" },
      })
    : [];

  return {
    popularProducts,
    salesSummary,
    purchaseSummary,
    expenseSummary,
    expenseByCategorySummary: expenseByCategorySummaryRaw.map((item) => ({
      ...item,
      amount: item.amount.toString(),
    })),
  };
}

export const getDashboardMetrics = async (_req: Request, res: Response): Promise<void> => {
  try {
    res.json(await loadDashboardMetrics());
  } catch (error) {
    res.status(500).json({ message: "Error retrieving dashboard metrics" });
  }
};
