import { FormEvent, useState } from "react";
import type { NewProduct, Product } from "@/state/api";

type Props = { product?: Product; onClose: () => void; onSave: (data: NewProduct) => Promise<void> };

function errorMessage(error: unknown) {
  const message = (error as { data?: { message?: string } })?.data?.message;
  return typeof message === "string" ? message : "Could not save product. Please try again.";
}

export default function ProductModal({ product, onClose, onSave }: Props) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [stock, setStock] = useState(String(product?.stockQuantity ?? ""));
  const [rating, setRating] = useState(product?.rating == null ? "" : String(product.rating));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSave({ name: name.trim(), price: Number(price), stockQuantity: Number(stock), rating: rating === "" ? null : Number(rating) });
      onClose();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  const input = "mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-slate-900";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="product-title" className="w-full max-w-md rounded-2xl bg-slate-50 p-6 shadow-xl text-slate-900">
        <h2 id="product-title" className="text-xl font-semibold">{product ? "Edit product" : "New product"}</h2>
        <form onSubmit={submit} className="mt-5 space-y-3">
          <label className="block">Name<input autoFocus required maxLength={120} className={input} value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="block">Price (INR)<input required type="number" min="0" max="1000000000" step="0.01" className={input} value={price} onChange={e => setPrice(e.target.value)} /></label>
          <label className="block">Stock quantity<input required type="number" min="0" max="2147483647" step="1" className={input} value={stock} onChange={e => setStock(e.target.value)} /></label>
          <label className="block">Rating (optional)<input type="number" min="0" max="5" step="0.1" className={input} value={rating} onChange={e => setRating(e.target.value)} /></label>
          {error && <p role="alert" className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" disabled={busy} onClick={onClose} className="rounded-lg border px-4 py-2">Cancel</button>
            <button disabled={busy} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">{busy ? "Saving…" : "Save product"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
