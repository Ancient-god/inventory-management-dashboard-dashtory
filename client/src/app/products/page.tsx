"use client";

import { Product, NewProduct, useCreateProductMutation, useGetProductsQuery, useUpdateProductMutation, useDeleteProductMutation } from "@/state/api";
import { PlusCircle, Search, Trash2, Pencil } from "lucide-react";
import { useState } from "react";
import ProductImage from "@/app/(components)/ProductImage";
import { currency, stockStatus } from "@/lib/inventory";
import ProductModal from "./CreateProductModal";
import DeleteProductModal from "./DeleteProductModal";

export default function Products() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All products");
  const [editor, setEditor] = useState<Product | "new" | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const { data, isLoading, isError, refetch } = useGetProductsQuery();
  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();
  const products = (data ?? []).filter(p => p.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (filter === "All products" || stockStatus(p.stockQuantity) === filter));
  async function save(product: NewProduct) {
    if (editor === "new") await createProduct(product).unwrap();
    else if (editor) await updateProduct({ productId: editor.productId, product }).unwrap();
  }
  return (
    <main className="space-y-6 pb-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-blue-600">Catalogue</p><h1 className="mt-1 text-3xl font-bold">Products</h1><p className="mt-1 text-slate-500">Manage the catalogue and monitor stock levels.</p></div>
        <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white" onClick={() => setEditor("new")}><PlusCircle size={18} /> New product</button>
      </header>
      <div className="flex flex-wrap gap-3">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border bg-slate-50 px-3 text-slate-800"><Search size={18} /><input className="min-w-0 flex-1 bg-transparent py-3 outline-none" aria-label="Search products" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} /></label>
        <select aria-label="Stock status" className="rounded-xl border bg-slate-50 px-3 py-2 text-slate-800" value={filter} onChange={e => setFilter(e.target.value)}>{["All products", "In stock", "Low stock", "Out of stock"].map(v => <option key={v}>{v}</option>)}</select>
      </div>
      {isLoading && <p>Loading products…</p>}
      {isError && <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">Could not load products. <button onClick={refetch} className="underline">Retry</button></div>}
      {!isLoading && !isError && <><p className="text-sm text-slate-500">{products.length} of {data?.length ?? 0} products</p>
        {!products.length && <p className="rounded-xl border border-dashed p-8 text-center">No products match your filters.</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map(p => <article key={p.productId} className="min-w-0 rounded-2xl border bg-slate-50 p-5 shadow-sm text-slate-900">
            <div className="flex justify-between gap-2"><ProductImage key={p.name} name={p.name} />
              <div className="flex gap-1"><button aria-label={"Edit " + p.name} onClick={() => setEditor(p)} className="h-9 rounded-lg p-2 hover:bg-slate-100"><Pencil size={16} /></button><button aria-label={"Delete " + p.name} onClick={() => setDeleting(p)} className="h-9 rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button></div>
            </div>
            <h2 className="mt-4 break-words text-lg font-semibold">{p.name}</h2>
            <p className="mt-1 text-xl font-bold">{currency(p.price)}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm"><span>{p.stockQuantity.toLocaleString("en-IN")} units</span><span className={p.stockQuantity === 0 ? "rounded-full bg-red-100 px-2 py-1 text-red-800" : p.stockQuantity <= 10 ? "rounded-full bg-amber-100 px-2 py-1 text-amber-800" : "rounded-full bg-emerald-100 px-2 py-1 text-emerald-800"}>{stockStatus(p.stockQuantity)}</span></div>
            <p className="mt-2 text-xs text-slate-500">Rating: {p.rating == null ? "Not rated" : p.rating + "/5"}</p>
          </article>)}
        </div></>}
      {editor && <ProductModal product={editor === "new" ? undefined : editor} onClose={() => setEditor(null)} onSave={save} />}
      {deleting && <DeleteProductModal productName={deleting.name} onClose={() => setDeleting(null)} onDelete={async () => { await deleteProduct(deleting.productId).unwrap(); }} />}
    </main>
  );
}
