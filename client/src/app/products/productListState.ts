// Derive the visible list solely from data for the active query.
export function productListState(currentData: readonly unknown[] | undefined,
  isFetching: boolean, isError: boolean): "error" | "loading" | "empty" | "ready" {
  if (isError) return "error";
  if (!currentData || isFetching) return "loading";
  return currentData.length ? "ready" : "empty";
}
