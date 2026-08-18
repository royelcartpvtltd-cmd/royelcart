"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  collection,
  onSnapshot,
  query,
  where,
  limit,
} from "firebase/firestore";

import {
  onAuthStateChanged,
  User,
} from "firebase/auth";

import { auth, db } from "../firebase/firebase";

type OrderProduct = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  status: string;
  total: number;
  paymentMethod: string;
  products: OrderProduct[];
  createdAt?: any;
};

function getStatusStyle(status: string) {
  switch (status) {
    case "Confirmed":
      return "bg-blue-100 text-blue-700 border-blue-300";

    case "Shipped":
      return "bg-purple-100 text-purple-700 border-purple-300";

    case "Delivered":
      return "bg-green-100 text-green-700 border-green-300";

    case "Cancelled":
      return "bg-red-100 text-red-700 border-red-300";

    default:
      return "bg-yellow-100 text-yellow-700 border-yellow-300";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "Confirmed":
      return "✅";

    case "Shipped":
      return "🚚";

    case "Delivered":
      return "🎉";

    case "Cancelled":
      return "❌";

    default:
      return "⏳";
  }
}

function formatDate(timestamp: any) {
  if (!timestamp?.toDate) {
    return "Date unavailable";
  }

  return timestamp.toDate().toLocaleString();
}

function isStepCompleted(
  currentStatus: string,
  step: string
) {
  const steps = [
    "Pending",
    "Confirmed",
    "Shipped",
    "Delivered",
  ];

  if (currentStatus === "Cancelled") {
    return false;
  }

  const currentIndex = steps.indexOf(currentStatus);
  const stepIndex = steps.indexOf(step);

  return currentIndex >= stepIndex;
}

/* =========================================================
   TRACK ORDER CONTENT
========================================================= */

function TrackOrderContent() {
  const searchParams = useSearchParams();

  const orderNumberFromUrl =
    searchParams.get("order") || "";

  const [user, setUser] =
    useState<User | null>(null);

  const [authLoading, setAuthLoading] =
    useState(true);

  const [orderNumber, setOrderNumber] =
    useState(orderNumberFromUrl);

  const [order, setOrder] =
    useState<Order | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [searched, setSearched] =
    useState(false);

  const [error, setError] =
    useState("");

  /* =========================================================
     AUTHENTICATION
  ========================================================= */

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        (currentUser) => {
          setUser(currentUser);
          setAuthLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  /* =========================================================
     URL ORDER NUMBER
  ========================================================= */

  useEffect(() => {
    setOrderNumber(orderNumberFromUrl);
  }, [orderNumberFromUrl]);

  /* =========================================================
     FIND ORDER
  ========================================================= */

  useEffect(() => {
    if (!user) {
      return;
    }

    if (!orderNumberFromUrl) {
      return;
    }

    const cleanOrderNumber =
      orderNumberFromUrl.trim();

    if (!cleanOrderNumber) {
      return;
    }

    setLoading(true);
    setSearched(true);
    setError("");
    setOrder(null);

    const ordersQuery = query(
      collection(db, "orders"),

      where(
        "orderNumber",
        "==",
        cleanOrderNumber
      ),

      where(
        "userId",
        "==",
        user.uid
      ),

      limit(1)
    );

    const unsubscribe = onSnapshot(
      ordersQuery,

      (snapshot) => {
        if (snapshot.empty) {
          setOrder(null);

          setError(
            "Order not found. Please check your Order Number."
          );

          setLoading(false);

          return;
        }

        const document =
          snapshot.docs[0];

        const data =
          document.data();

        const orderData: Order = {
          id: document.id,

          orderNumber:
            data.orderNumber ||
            document.id,

          customerName:
            data.customerName ||
            "",

          phone:
            data.phone ||
            "",

          address:
            data.address ||
            "",

          pincode:
            data.pincode ||
            "",

          status:
            data.status ||
            "Pending",

          total:
            Number(data.total || 0),

          paymentMethod:
            data.paymentMethod ||
            "Cash on Delivery",

          products:
            Array.isArray(data.products)
              ? data.products
              : [],

          createdAt:
            data.createdAt,
        };

        setOrder(orderData);
        setError("");
        setLoading(false);
      },

      (firebaseError) => {
        console.error(
          "Tracking error:",
          firebaseError
        );

        setOrder(null);

        setError(
          "Unable to load this order. Please try again."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [
    user,
    orderNumberFromUrl,
  ]);

  /* =========================================================
     SEARCH ORDER
  ========================================================= */

  const handleSearch = () => {
    const value =
      orderNumber.trim();

    if (!value) {
      setError(
        "Please enter your Order Number."
      );

      setOrder(null);
      setSearched(true);

      return;
    }

    const newUrl =
      `/track?order=${encodeURIComponent(
        value
      )}`;

    window.history.pushState(
      {},
      "",
      newUrl
    );

    window.dispatchEvent(
      new PopStateEvent("popstate")
    );
  };

  /* =========================================================
     AUTH LOADING
  ========================================================= */

  if (authLoading) {
    return (
      <main className="max-w-4xl mx-auto py-20 px-6">
        <div className="text-center">
          <div className="text-5xl mb-4">
            ⏳
          </div>

          <h2 className="text-xl font-bold">
            Checking your account...
          </h2>
        </div>
      </main>
    );
  }

  /* =========================================================
     LOGIN REQUIRED
  ========================================================= */

  if (!user) {
    return (
      <main className="max-w-4xl mx-auto py-20 px-6">

        <div className="bg-white shadow-xl rounded-xl p-10 text-center max-w-md mx-auto">

          <div className="text-5xl mb-5">
            🔐
          </div>

          <h1 className="text-3xl font-bold">
            Login Required
          </h1>

          <p className="text-gray-600 mt-3">
            Please login to track your order.
          </p>

          <button
            onClick={() => {
              const redirect =
                orderNumber
                  ? `/track?order=${encodeURIComponent(
                      orderNumber
                    )}`
                  : "/track";

              window.location.href =
                `/login?redirect=${encodeURIComponent(
                  redirect
                )}`;
            }}
            className="mt-6 w-full bg-yellow-500 hover:bg-yellow-400 rounded-lg py-3 font-bold"
          >
            🔐 Login
          </button>

        </div>

      </main>
    );
  }

  /* =========================================================
     MAIN PAGE
  ========================================================= */

  return (
    <main className="max-w-4xl mx-auto py-10 px-6">

      {/* HEADER */}

      <div className="text-center mb-8">

        <h1 className="text-4xl font-bold">
          📦 Track Your Order
        </h1>

        <p className="text-gray-600 mt-3">
          Enter your RoyelCart Order Number
          to check your order status.
        </p>

      </div>

      {/* SEARCH BOX */}

      <div className="bg-white shadow-xl rounded-xl p-6 mb-8">

        <label className="block font-bold mb-2">
          Order Number
        </label>

        <div className="flex flex-col sm:flex-row gap-3">

          <input
            type="text"
            value={orderNumber}
            onChange={(e) =>
              setOrderNumber(
                e.target.value
              )
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
            placeholder="Example: RC-20260806-4821"
            className="flex-1 border rounded-lg p-3 outline-none focus:ring-2 focus:ring-yellow-400"
          />

          <button
            onClick={handleSearch}
            disabled={loading}
            className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 px-8 py-3 rounded-lg font-bold"
          >
            🔎 Track Order
          </button>

        </div>

      </div>

      {/* LOADING */}

      {loading && (
        <div className="bg-white shadow rounded-xl p-8 text-center mb-6">

          <div className="text-4xl mb-3">
            ⏳
          </div>

          <p className="font-semibold">
            Finding your order...
          </p>

        </div>
      )}

      {/* ERROR */}

      {!loading &&
        searched &&
        error && (

          <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center mb-6">

            <div className="text-5xl mb-3">
              ❌
            </div>

            <h2 className="text-xl font-bold text-red-600">
              Order Not Found
            </h2>

            <p className="text-gray-600 mt-2">
              {error}
            </p>

          </div>
        )}

      {/* ORDER DETAILS */}

      {!loading && order && (

        <div className="space-y-6">

          {/* ORDER SUMMARY */}

          <div className="bg-white shadow-xl rounded-xl p-6">

            <div className="flex flex-col sm:flex-row sm:justify-between gap-4">

              <div>

                <p className="text-gray-500">
                  Order Number
                </p>

                <h2 className="text-2xl font-bold break-all">
                  {order.orderNumber}
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                  📅{" "}
                  {formatDate(
                    order.createdAt
                  )}
                </p>

              </div>

              <div className="sm:text-right">

                <p className="text-gray-500">
                  Order Total
                </p>

                <p className="text-3xl font-bold text-green-600">
                  ₹{order.total}
                </p>

              </div>

            </div>

            <div className="border-t mt-5 pt-5">

              <span
                className={`inline-block px-4 py-2 rounded-full border font-bold ${getStatusStyle(
                  order.status
                )}`}
              >
                {getStatusIcon(
                  order.status
                )}{" "}
                {order.status}
              </span>

            </div>

          </div>

          {/* STATUS TIMELINE */}

          <div className="bg-white shadow-xl rounded-xl p-6">

            <h2 className="text-2xl font-bold mb-6">
              📋 Order Status
            </h2>

            {order.status ===
            "Cancelled" ? (

              <div className="bg-red-50 border border-red-200 rounded-xl p-5">

                <div className="text-4xl mb-2">
                  ❌
                </div>

                <h3 className="text-xl font-bold text-red-700">
                  Order Cancelled
                </h3>

                <p className="text-gray-600 mt-1">
                  This order has been cancelled.
                </p>

              </div>

            ) : (

              <div className="space-y-4">

                {/* Pending */}

                <div
                  className={`p-4 rounded-lg border ${
                    isStepCompleted(
                      order.status,
                      "Pending"
                    )
                      ? "bg-yellow-50 border-yellow-300"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3">

                    <div className="text-2xl">
                      ⏳
                    </div>

                    <div>
                      <strong>
                        Order Placed
                      </strong>

                      <p className="text-sm text-gray-600">
                        Your order has been received.
                      </p>
                    </div>

                  </div>
                </div>

                {/* Confirmed */}

                <div
                  className={`p-4 rounded-lg border ${
                    isStepCompleted(
                      order.status,
                      "Confirmed"
                    )
                      ? "bg-blue-50 border-blue-300"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3">

                    <div className="text-2xl">
                      ✅
                    </div>

                    <div>
                      <strong>
                        Confirmed
                      </strong>

                      <p className="text-sm text-gray-600">
                        Your order has been confirmed.
                      </p>
                    </div>

                  </div>
                </div>

                {/* Shipped */}

                <div
                  className={`p-4 rounded-lg border ${
                    isStepCompleted(
                      order.status,
                      "Shipped"
                    )
                      ? "bg-purple-50 border-purple-300"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3">

                    <div className="text-2xl">
                      🚚
                    </div>

                    <div>
                      <strong>
                        Shipped
                      </strong>

                      <p className="text-sm text-gray-600">
                        Your order is on the way.
                      </p>
                    </div>

                  </div>
                </div>

                {/* Delivered */}

                <div
                  className={`p-4 rounded-lg border ${
                    isStepCompleted(
                      order.status,
                      "Delivered"
                    )
                      ? "bg-green-50 border-green-300"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3">

                    <div className="text-2xl">
                      🎉
                    </div>

                    <div>
                      <strong>
                        Delivered
                      </strong>

                      <p className="text-sm text-gray-600">
                        Your order has been delivered.
                      </p>
                    </div>

                  </div>
                </div>

              </div>
            )}

          </div>

          {/* CUSTOMER INFORMATION */}

          <div className="bg-white shadow-xl rounded-xl p-6">

            <h2 className="text-2xl font-bold mb-5">
              👤 Customer Information
            </h2>

            <div className="space-y-3">

              <p>
                <strong>Name:</strong>{" "}
                {order.customerName}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {order.phone}
              </p>

              <p>
                <strong>Address:</strong>{" "}
                {order.address}
              </p>

              <p>
                <strong>PIN Code:</strong>{" "}
                {order.pincode}
              </p>

              <p>
                <strong>Payment:</strong>{" "}
                {order.paymentMethod}
              </p>

              <p className="text-gray-500 text-sm">
                <strong>
                  Order Date:
                </strong>{" "}
                {formatDate(
                  order.createdAt
                )}
              </p>

            </div>

          </div>

          {/* PRODUCTS */}

          <div className="bg-white shadow-xl rounded-xl p-6">

            <h2 className="text-2xl font-bold mb-5">
              🛍️ Ordered Products
            </h2>

            {order.products.length ===
            0 ? (

              <p className="text-gray-500">
                No product information available.
              </p>

            ) : (

              <div className="space-y-4">

                {order.products.map(
                  (
                    product,
                    index
                  ) => (

                    <div
                      key={`${product.id}-${index}`}
                      className="flex flex-col sm:flex-row sm:items-center gap-4 border rounded-xl p-4"
                    >

                      <img
                        src={
                          product.image
                        }
                        alt={
                          product.name
                        }
                        className="w-20 h-20 object-cover rounded-lg border"
                      />

                      <div className="flex-1">

                        <h3 className="font-bold text-lg">
                          {product.name}
                        </h3>

                        <p className="text-gray-600">
                          Price: ₹
                          {product.price}
                        </p>

                        <p className="text-gray-600">
                          Quantity:{" "}
                          {
                            product.quantity
                          }
                        </p>

                      </div>

                      <div className="font-bold text-lg">

                        ₹
                        {Number(
                          product.price
                        ) *
                          Number(
                            product.quantity
                          )}

                      </div>

                    </div>

                  )
                )}

              </div>
            )}

          </div>

        </div>
      )}

    </main>
  );
}

/* =========================================================
   PAGE
   Suspense fixes Next.js useSearchParams build error
========================================================= */

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-4xl mx-auto py-20 px-6">
          <div className="text-center">
            <div className="text-5xl mb-4">
              ⏳
            </div>

            <h2 className="text-xl font-bold">
              Loading order tracking...
            </h2>
          </div>
        </main>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}