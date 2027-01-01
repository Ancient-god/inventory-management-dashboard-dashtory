import React, { useEffect, useState } from "react";
import Header from "@/app/(components)/Header";
import { mutationErrorMessage } from "./productForm";

type DeleteProductModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onDelete: () => Promise<unknown>;
  productName: string;
};

const DeleteProductModal = ({
  isOpen,
  onClose,
  onDelete,
  productName,
}: DeleteProductModalProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (isOpen) setError("");
  }, [isOpen, productName]);

  const handleDelete = async () => {
    if (isDeleting) return;
    setError("");
    setIsDeleting(true);
    try {
      await onDelete();
      onClose();
    } catch (error) {
      setError(mutationErrorMessage(error, "Could not delete the product. Please try again."));
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-20">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <Header name="Delete Product" />
        <p className="mt-4 text-gray-700">
          Are you sure you want to delete{" "}
          <span className="font-semibold">{productName}</span>?
        </p>
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-700 disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="ml-2 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-700 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteProductModal;
