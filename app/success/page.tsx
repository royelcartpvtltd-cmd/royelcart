"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SuccessContent() {
  const searchParams =
    useSearchParams();

  const orderNumber =
    searchParams.get("order");

  return (
    <main className="max-w-3xl mx-auto py-20 px-6 text-center">

      <div className="bg-white shadow-xl rounded-xl p-10">

        <div className="text-6xl">
          ✅
        </div>

        <h1 className="text-3xl font-bold mt-5">
          Order Placed Successfully!
        </h1>

        <p className="mt-4 text-gray-600">
          Thank you for shopping with
          RoyelCart.
        </p>

        {/* Order Number */}

        {orderNumber && (
          <div className="mt-8 bg-yellow-50 border border-yellow-300 rounded-xl p-5">

            <p className="text-gray-600 font-semibold">
              Your Order Number
            </p>

            <p className="text-2xl font-bold mt-2">
              {orderNumber}
            </p>

            <p className="text-sm text-gray-500 mt-2">
              Please save this Order Number
              for future tracking.
            </p>

          </div>
        )}

        {/* Payment */}

        <div className="mt-5 bg-green-50 border border-green-200 rounded-xl p-5">

          <p className="font-bold text-green-700">
            💵 Payment Method
          </p>

          <p className="mt-1">
            Cash on Delivery
          </p>

        </div>

        {/* Buttons */}

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">

          <Link
            href="/"
            className="bg-yellow-500 px-8 py-3 rounded-lg font-bold hover:bg-yellow-400"
          >
            Continue Shopping
          </Link>

          {orderNumber && (
            <Link
              href={`/track?order=${orderNumber}`}
              className="bg-black text-white px-8 py-3 rounded-lg font-bold hover:bg-gray-800"
            >
              📦 Track Order
            </Link>
          )}

        </div>

      </div>

    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-3xl mx-auto py-20 px-6 text-center">
          <p className="text-xl font-semibold">
            Loading...
          </p>
        </main>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}