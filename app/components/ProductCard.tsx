"use client";

import { useCart } from "../context/CartContext";

type Product = {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  rating: number;
  discount: number;
};

export default function ProductCard({
  product,
}: {
  product: Product;
}) {
  const { addToCart } = useCart();

  const oldPrice =
    product.oldPrice ??
    Math.round(product.price / (1 - product.discount / 100));

  return (
    <div className="relative bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition duration-300">
      <div className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 rounded-lg font-bold">
        -{product.discount}%
      </div>

      <img
        src={product.image}
        alt={product.name}
        className="w-full h-64 object-cover"
      />

      <div className="p-5">
        <h3 className="text-xl font-bold">
          {product.name}
        </h3>

        <div className="mt-2 text-yellow-500">
          ⭐⭐⭐⭐⭐ ({product.rating})
        </div>

        <div className="mt-3 flex items-center gap-3">
          <span className="text-2xl font-bold text-yellow-600">
            ₹{product.price}
          </span>

          <span className="text-gray-400 line-through">
            ₹{oldPrice}
          </span>
        </div>

        <button
          onClick={() => addToCart(product)}
          className="mt-5 w-full bg-yellow-500 py-3 rounded-xl font-bold hover:bg-yellow-400 transition"
        >
          🛒 Add to Cart
        </button>
      </div>
    </div>
  );
}