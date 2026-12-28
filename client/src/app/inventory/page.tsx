"use client";

import { useGetProductsQuery } from "@/state/api";
import { currency, stockStatus } from "@/lib/inventory";
import Header from "@/app/(components)/Header";
import { DataGrid, GridColDef } from "@mui/x-data-grid";

const columns: GridColDef[] = [
  { field: "productId", headerName: "ID", width: 90 },
  { field: "name", headerName: "Product Name", width: 200 },
  {
    field: "price",
    headerName: "Price",
    width: 110,
    type: "number",
    valueFormatter: (value) => currency(Number(value)),
  },
  {
    field: "rating",
    headerName: "Rating",
    width: 110,
    type: "number",
    valueFormatter: (value) => value == null ? "N/A" : String(value),
  },
  {
    field: "stockQuantity",
    headerName: "Stock Quantity",
    width: 150,
    type: "number",
  },
  { field: "status", headerName: "Stock status", width: 150, valueGetter: (_, row) => stockStatus(row.stockQuantity) },
  { field: "retailValue", headerName: "Retail stock value", width: 160, type: "number", valueGetter: (_, row) => row.stockQuantity * row.price, valueFormatter: value => currency(Number(value)) },
];

const Inventory = () => {
  const { data: products, isError, isLoading } = useGetProductsQuery();

  if (isLoading) {
    return <div className="py-4">Loading...</div>;
  }

  if (isError || !products) {
    return (
      <div className="text-center text-red-500 py-4">
        Failed to fetch products
      </div>
    );
  }

  return (
    <>
    <head>
        <title>Inv-Manage</title>
        <link rel="icon" href="https://prathvilolu.s3.ap-south-1.amazonaws.com/logo.png" />
      </head>
    <div className="flex flex-col">
      <Header name="Inventory" />
      <DataGrid
        rows={products}
        columns={columns}
        getRowId={(row) => row.productId}
        checkboxSelection
        className="bg-white shadow rounded-lg border border-gray-200 mt-5 !text-gray-700"
        />
    </div>
    </>
  );
};

export default Inventory;
