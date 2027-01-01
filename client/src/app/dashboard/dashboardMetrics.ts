export function sortChronologically<T extends { date: string }>(records: readonly T[]): T[] {
  return [...records].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function averageReportedChange(
  records: readonly { changePercentage?: number | null }[]
): number | null {
  const values = records
    .map((record) => record.changePercentage)
    .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}
