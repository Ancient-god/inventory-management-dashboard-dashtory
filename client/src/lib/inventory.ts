import type { Product } from "@/state/api";

export const LOW_STOCK_LIMIT = 10;
export const currency = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value);

export function stockStatus(stock: number) {
  return stock === 0 ? "Out of stock" : stock <= LOW_STOCK_LIMIT ? "Low stock" : "In stock";
}

export function inventoryMetrics(products: Product[]) {
  return products.reduce((result, product) => ({
    skus: result.skus + 1,
    units: result.units + product.stockQuantity,
    retailValue: result.retailValue + product.stockQuantity * product.price,
    low: result.low + Number(product.stockQuantity > 0 && product.stockQuantity <= LOW_STOCK_LIMIT),
    out: result.out + Number(product.stockQuantity === 0),
  }), { skus: 0, units: 0, retailValue: 0, low: 0, out: 0 });
}
