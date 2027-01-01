import { randomUUID } from "node:crypto";
import { Request, Response } from "express";
import { Prisma, PrismaClient, Products } from "@prisma/client";

const prisma = new PrismaClient();

export type ProductStore = {
  findMany(args: Prisma.ProductsFindManyArgs): Promise<Products[]>;
  create(args: Prisma.ProductsCreateArgs): Promise<Products>;
  delete(args: Prisma.ProductsDeleteArgs): Promise<Products>;
};

function productData(body: unknown): Prisma.ProductsCreateInput | null {
  if (!body || typeof body !== "object") return null;
  const { productId, name, price, rating, stockQuantity } = body as Record<string, unknown>;

  if (productId !== undefined && (typeof productId !== "string" || !productId.trim())) return null;
  if (typeof name !== "string" || !name.trim()) return null;
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) return null;
  if (typeof stockQuantity !== "number" || !Number.isInteger(stockQuantity) ||
      stockQuantity < 0 || stockQuantity > 2147483647) return null;
  if (rating != null && (typeof rating !== "number" || !Number.isFinite(rating) ||
      rating < 0 || rating > 5)) return null;

  return {
    productId: typeof productId === "string" ? productId : randomUUID(),
    name: name.trim(),
    price,
    stockQuantity,
    rating: typeof rating === "number" ? rating : null,
  };
}

function prismaError(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

export function createProductHandlers(store: ProductStore = prisma.products) {
  return {
    getProducts: async (req: Request, res: Response): Promise<void> => {
      try {
        const search = req.query.search;
        if (search !== undefined && typeof search !== "string") {
          res.status(400).json({ message: "Search must be a string" });
          return;
        }
        const products = await store.findMany({
          where: search?.trim()
            ? { name: { contains: search.trim(), mode: "insensitive" } }
            : {},
        });
        res.json(products);
      } catch (error) {
        res.status(500).json({ message: "Error retrieving products" });
      }
    },

    createProduct: async (req: Request, res: Response): Promise<void> => {
      const data = productData(req.body);
      if (!data) {
        res.status(400).json({
          message: "Enter a name, non-negative finite price, whole stock quantity, and an optional rating from 0 to 5.",
        });
        return;
      }
      try {
        const product = await store.create({ data });
        res.status(201).json(product);
      } catch (error) {
        if (prismaError(error, "P2002")) {
          res.status(409).json({ message: "A product with that ID already exists." });
          return;
        }
        res.status(500).json({ message: "Error creating product" });
      }
    },

    deleteProduct: async (req: Request, res: Response): Promise<void> => {
      try {
        await store.delete({ where: { productId: req.params.productId } });
        res.status(204).send();
      } catch (error) {
        if (prismaError(error, "P2025")) {
          res.status(404).json({ message: "Product not found" });
          return;
        }
        if (prismaError(error, "P2003")) {
          res.status(409).json({ message: "This product has sales or purchase history and cannot be deleted." });
          return;
        }
        res.status(500).json({ message: "Error deleting product" });
      }
    },
  };
}

export const { getProducts, createProduct, deleteProduct } = createProductHandlers();
