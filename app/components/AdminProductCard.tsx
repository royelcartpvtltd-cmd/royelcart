"use client";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  rating: number;
  discount: number;
};

type Props = {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
};

export default function AdminProductCard({
  product,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 flex items-center justify-between">

      <div className="flex items-center gap-4">

        <img
          src={product.image}
          alt={product.name}
          className="w-20 h-20 rounded-lg object-cover border"
        />

        <div>
          <h2 className="text-xl font-bold">
            {product.name}
          </h2>

          <p className="text-gray-600">
            ₹{product.price}
          </p>

          <p>
            ⭐ {product.rating}
          </p>

          <p className="text-red-600">
            {product.discount}% OFF
          </p>
        </div>

      </div>

      <div className="flex gap-3">

        <button
          onClick={() => onEdit(product)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Edit
        </button>

        <button
          onClick={() => onDelete(product.id)}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
        >
          Delete
        </button>

      </div>

    </div>
  );
}