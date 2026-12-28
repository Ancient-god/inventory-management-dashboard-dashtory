import { useState } from "react";

export default function DeleteProductModal({ productName, onClose, onDelete }: { productName: string; onClose: () => void; onDelete: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function confirm() {
    setBusy(true);
    setError("");
    try { await onDelete(); onClose(); }
    catch (err) {
      setError((err as { data?: { message?: string } })?.data?.message ?? "Could not delete product.");
    } finally { setBusy(false); }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-md rounded-2xl bg-slate-50 p-6 text-slate-900">
        <h2 id="delete-title" className="text-xl font-semibold">Delete product?</h2>
        <p className="mt-4">Remove <strong>{productName}</strong> from the catalogue? Products with transaction history cannot be deleted.</p>
        {error && <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-red-700">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button disabled={busy} onClick={onClose} className="rounded-lg border px-4 py-2">Cancel</button>
          <button disabled={busy} onClick={confirm} className="rounded-lg bg-red-600 px-4 py-2 text-white disabled:opacity-50">{busy ? "Deleting…" : "Delete"}</button>
        </div>
      </section>
    </div>
  );
}
