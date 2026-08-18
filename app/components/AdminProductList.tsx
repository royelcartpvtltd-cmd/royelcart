"use client";

import AdminProductCard from "./AdminProductCard";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  rating: number;
  discount: number;
};

type Props = {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
};

export default function AdminProductList({
  products,
  onEdit,
  onDelete,
}: Props) {
  if (products.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500">
        No Products Found
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {products.map((product) => (
        <AdminProductCard
          key={product.id}
          product={product}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}