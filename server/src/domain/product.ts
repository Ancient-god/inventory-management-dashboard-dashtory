import { randomUUID } from "node:crypto";

export class ProductValidationError extends Error {}

export function parseProduct(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new ProductValidationError("A product object is required.");
  }
  const { name, price, stockQuantity, rating } = input as Record<string, unknown>;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 120) {
    throw new ProductValidationError("Name must contain 1–120 characters.");
  }
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 1e9) {
    throw new ProductValidationError("Price must be a finite number between 0 and 1 billion.");
  }
  if (typeof stockQuantity !== "number" || !Number.isInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 2147483647) {
    throw new ProductValidationError("Stock must be a non-negative whole number within the database limit.");
  }
  if (rating !== undefined && rating !== null &&
      (typeof rating !== "number" || !Number.isFinite(rating) || rating < 0 || rating > 5)) {
    throw new ProductValidationError("Rating must be between 0 and 5.");
  }
  return { name: name.trim(), price, stockQuantity, rating: (rating ?? null) as number | null };
}

export function newProduct(input: unknown) {
  return { productId: randomUUID(), ...parseProduct(input) };
}
