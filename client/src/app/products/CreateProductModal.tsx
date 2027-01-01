import React, { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Header from "@/app/(components)/Header";
import type { NewProduct } from "@/state/api";
import { emptyProductForm, mutationErrorMessage, toNewProduct } from "./productForm";

type CreateProductModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (formData: NewProduct) => Promise<unknown>;
};

const CreateProductModal = ({ isOpen, onClose, onCreate }: CreateProductModalProps) => {
  const [formData, setFormData] = useState(emptyProductForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setFormData(emptyProductForm);
      setError("");
    }
  }, [isOpen]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);
    try {
      await onCreate(toNewProduct(formData));
      onClose();
    } catch (error) {
      setError(mutationErrorMessage(error, "Could not create the product. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;
  const labelCssStyles = "block text-sm font-medium text-gray-700";
  const inputCssStyles = "block w-full mb-2 p-2 border-gray-500 border-2 rounded-md";

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-20">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <Header name="Create New Product" />
        <form onSubmit={handleSubmit} className="mt-5">
          <label htmlFor="product-name" className={labelCssStyles}>Product Name</label>
          <input id="product-name" type="text" name="name" placeholder="Name"
            onChange={handleChange} value={formData.name} className={inputCssStyles} required />

          <label htmlFor="product-price" className={labelCssStyles}>Price</label>
          <input id="product-price" type="number" name="price" placeholder="Price"
            onChange={handleChange} value={formData.price} className={inputCssStyles}
            min={0} step="any" required />

          <label htmlFor="product-stock" className={labelCssStyles}>Stock Quantity</label>
          <input id="product-stock" type="number" name="stockQuantity" placeholder="Stock Quantity"
            onChange={handleChange} value={formData.stockQuantity} className={inputCssStyles}
            min={0} max={2147483647} step={1} required />

          <label htmlFor="product-rating" className={labelCssStyles}>Rating (optional)</label>
          <input id="product-rating" type="number" name="rating" placeholder="Rating"
            onChange={handleChange} value={formData.rating} className={inputCssStyles}
            min={0} max={5} step="any" />

          <p className="mt-3 text-sm text-gray-600">
            Image uploads are unavailable until authenticated storage is configured. A product can still be created.
          </p>
          {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create"}
          </button>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            type="button"
            className="ml-2 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-700 disabled:opacity-50"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateProductModal;
