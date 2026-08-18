"use client";

import Link from "next/link";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCart();

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">

      <h1 className="text-4xl font-bold mb-8">
        🛒 Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="text-center py-20">

          <h2 className="text-2xl font-semibold mb-5">
            Your cart is empty
          </h2>

          <Link
            href="/"
            className="bg-yellow-500 px-6 py-3 rounded-lg font-bold hover:bg-yellow-400"
          >
            Continue Shopping
          </Link>

        </div>
      ) : (
        <>
          <div className="space-y-5">

            {cart.map((item) => (
              <div
                key={item.id}
                className="border rounded-xl p-5 flex justify-between items-center"
              >

                <div className="flex items-center gap-5">

                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />

                  <div>

                    <h3 className="text-xl font-bold">
                      {item.name}
                    </h3>

                    <p className="text-yellow-600 font-bold mt-2">
                      ₹{item.price}
                    </p>

                    <div className="flex items-center gap-3 mt-4">

                      <button
                        onClick={() => decreaseQuantity(item.id)}
                        className="bg-gray-200 w-8 h-8 rounded"
                      >
                        −
                      </button>

                      <span className="font-bold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => increaseQuantity(item.id)}
                        className="bg-gray-200 w-8 h-8 rounded"
                      >
                        +
                      </button>

                    </div>

                  </div>

                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Remove
                </button>

              </div>
            ))}

          </div>

          <div className="border-t mt-10 pt-8 flex justify-between items-center">

            <h2 className="text-3xl font-bold">
              Total : ₹{total}
            </h2>

            <Link
              href="/checkout"
              className="bg-black text-white px-8 py-4 rounded-xl font-bold hover:bg-gray-800"
            >
              Checkout
            </Link>

          </div>

        </>
      )}

    </main>
  );
}