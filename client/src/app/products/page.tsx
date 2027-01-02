"use client";

import { NewProduct, useCreateProductMutation, useGetProductsQuery, useDeleteProductMutation } from "@/state/api";
import { PlusCircleIcon, SearchIcon, Trash2Icon } from "lucide-react";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/app/(components)/Header";
import Rating from "@/app/(components)/Rating";
import CreateProductModal from "./CreateProductModal";
import DeleteProductModal from "./DeleteProductModal";
import ProductImage from "@/app/(components)/ProductImage";
import { productListState } from "./productListState";

function ProductList({ initialSearch }: { initialSearch: string }) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<{ productId: string; name: string } | null>(null);

  // currentData belongs to this exact search; RTK Query's data can still contain
  // the previous search response while a new request is pending.
  const { currentData: products, isFetching, isError, refetch } =
    useGetProductsQuery(searchTerm.trim() || undefined);
  const listState = productListState(products, isFetching, isError);
  const [createProduct] = useCreateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

  const handleCreateProduct = (productData: NewProduct) => createProduct(productData).unwrap();

  const handleOpenDeleteModal = (productId: string, name: string) => {
    setProductToDelete({ productId, name });
    setDeleteModalOpen(true);
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) throw new Error("No product selected.");
    await deleteProduct(productToDelete.productId).unwrap();
    setProductToDelete(null);
  };

  return (
    <div className="mx-auto pb-5 w-full">
      {/* SEARCH BAR */}
      <div className="mb-6">
        <div className="flex items-center border-2 border-gray-200 rounded">
          <SearchIcon className="w-5 h-5 text-gray-500 m-2" />
          <input
            className="w-full py-2 px-4 rounded bg-white"
            placeholder="Search products..."
            aria-label="Search products"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* HEADER BAR */}
      <div className="flex justify-between items-center mb-6">
        <Header name="Products" />
        <button
          className="flex items-center bg-blue-500 hover:bg-blue-700 text-gray-200 font-bold py-2 px-4 rounded"
          onClick={() => setIsModalOpen(true)}
        >
          <PlusCircleIcon className="w-5 h-5 mr-2 !text-gray-200" /> Create Product
        </button>
      </div>

      {/* PRODUCT LIST */}
      {listState === "error" ? (
        <div role="alert" className="py-4 text-center text-red-600">
          Failed to fetch products.{" "}
          <button type="button" className="underline" onClick={() => refetch()}>Retry</button>
        </div>
      ) : listState === "loading" ? (
        <div role="status" className="py-4">Loading products...</div>
      ) : listState === "empty" ? (
        <div role="status" className="py-4">
          {searchTerm.trim() ? "No matching products. Try a different search." : "No products yet."}
        </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 justify-between">
        {products?.map((product) => (
          <div key={product.productId} className="border shadow rounded-md p-4 max-w-full w-full mx-auto relative">
            {/* Delete Button */}
            <button
              className="absolute top-2 right-2 text-red-500 hover:text-red-700"
              aria-label={`Delete ${product.name}`}
              onClick={() => handleOpenDeleteModal(product.productId, product.name)}
            >
              <Trash2Icon className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center">
              <ProductImage key={product.name} name={product.name} size={100} className="mb-3 rounded-2xl" />
              <h3 className="text-lg text-gray-900 font-semibold">{product.name}</h3>
              <p className="text-gray-800">₹{product.price.toFixed(2)}</p>
              <div className="text-sm text-gray-600 mt-1">Stock: {product.stockQuantity}</div>
              {product.rating != null && (
                <div className="flex items-center mt-2">
                  <Rating rating={product.rating} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      )}

      {/* CREATE MODAL */}
      <CreateProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateProduct}
      />

      {/* DELETE MODAL */}
      <DeleteProductModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onDelete={handleDeleteProduct}
        productName={productToDelete?.name || ""}
      />
    </div>
  );
}

// The navbar submits a normal GET request and this page consumes its query.
// A keyed list also restores the right search when the URL changes (e.g. Back).
function ProductsFromUrl() {
  const search = useSearchParams().get("search") ?? "";
  return <ProductList key={search} initialSearch={search} />;
}

export default function Products() {
  return (
    <Suspense fallback={<div role="status">Loading products...</div>}>
      <ProductsFromUrl />
    </Suspense>
  );
}
