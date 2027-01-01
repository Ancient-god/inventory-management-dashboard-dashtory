import type { NewProduct } from "@/state/api";

export type ProductFormFields = {
  name: string;
  price: string;
  stockQuantity: string;
  rating: string;
};

export const emptyProductForm: ProductFormFields = {
  name: "",
  price: "",
  stockQuantity: "",
  rating: "",
};

export function toNewProduct(fields: ProductFormFields): NewProduct {
  const name = fields.name.trim();
  const price = Number(fields.price);
  const stockQuantity = Number(fields.stockQuantity);
  const rating = fields.rating.trim() === "" ? undefined : Number(fields.rating);

  if (!name) throw new Error("Enter a product name.");
  if (!fields.price.trim() || !Number.isFinite(price) || price < 0) {
    throw new Error("Enter a valid non-negative price.");
  }
  if (!fields.stockQuantity.trim() || !Number.isInteger(stockQuantity) ||
      stockQuantity < 0 || stockQuantity > 2147483647) {
    throw new Error("Enter a non-negative whole stock quantity.");
  }
  if (rating !== undefined && (!Number.isFinite(rating) || rating < 0 || rating > 5)) {
    throw new Error("Enter a rating from 0 to 5, or leave it empty.");
  }
  return { name, price, stockQuantity, rating };
}

export function mutationErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;
    if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
      return data.message;
    }
  }
  return fallback;
}
