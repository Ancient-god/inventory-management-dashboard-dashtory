import { Router } from "express";
import { createProductHandlers, ProductStore } from "../controllers/productController";

export function createProductRouter(store?: ProductStore) {
  const router = Router();
  const handlers = createProductHandlers(store);

  router.get("/", handlers.getProducts);
  router.post("/", handlers.createProduct);
  router.delete("/:productId", handlers.deleteProduct);
  return router;
}

export default createProductRouter();
