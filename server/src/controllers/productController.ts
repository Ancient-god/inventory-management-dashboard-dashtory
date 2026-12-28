import { Request, Response } from "express";
import { Prisma, PrismaClient } from "@prisma/client";
import { newProduct, parseProduct, ProductValidationError } from "../domain/product";

const prisma = new PrismaClient();

function respondError(res: Response, error: unknown, fallback: string) {
  if (error instanceof ProductValidationError) {
    res.status(400).json({ message: error.message });
  } else if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    res.status(404).json({ message: "Product not found." });
  } else if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    res.status(409).json({ message: "This product has sales or purchase history and cannot be deleted." });
  } else {
    res.status(500).json({ message: fallback });
  }
}

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const search = req.query.search;
    if (search !== undefined && (typeof search !== "string" || search.length > 120)) {
      res.status(400).json({ message: "Search must be a string of at most 120 characters." });
      return;
    }
    const products = await prisma.products.findMany({
      where: search ? { name: { contains: search.trim(), mode: "insensitive" } } : undefined,
      orderBy: [{ name: "asc" }, { productId: "asc" }],
    });
    res.json(products);
  } catch (error) { respondError(res, error, "Error retrieving products"); }
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await prisma.products.create({ data: newProduct(req.body) });
    res.status(201).json(product);
  } catch (error) { respondError(res, error, "Error creating product"); }
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await prisma.products.update({
      where: { productId: req.params.productId }, data: parseProduct(req.body),
    });
    res.json(product);
  } catch (error) { respondError(res, error, "Error updating product"); }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    // Let the database enforce foreign keys atomically. Never erase sales history.
    await prisma.products.delete({ where: { productId: req.params.productId } });
    res.status(204).send();
  } catch (error) { respondError(res, error, "Error deleting product"); }
};
