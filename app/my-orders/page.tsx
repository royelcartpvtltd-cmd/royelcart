"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  collection,
  onSnapshot,
  query,
  where,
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
  email: string;
  phone: string;
  address: string;
  pincode: string;
  status: string;
  total: number;
  paymentMethod: string;
  products: OrderProduct[];
  createdAt?: any;
};

function formatDate(timestamp: any) {
  if (!timestamp?.toDate) {
    return "Date unavailable";
  }

  try {
    return timestamp.toDate().toLocaleString();
  } catch {
    return "Date unavailable";
  }
}

function getStatusStyle(status: string) {
  switch (status) {
    case "Confirmed":
      return "bg-blue-100 text-blue-700";

    case "Shipped":
      return "bg-purple-100 text-purple-700";

    case "Delivered":
      return "bg-green-100 text-green-700";

    case "Cancelled":
      return "bg-red-100 text-red-700";

    default:
      return "bg-yellow-100 text-yellow-700";
  }
}

export default function MyOrdersPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  const [loadingAuth, setLoadingAuth] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [error, setError] = useState("");

  // =====================================================
  // AUTHENTICATION
  // =====================================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        if (!currentUser) {
          setUser(null);
          setLoadingAuth(false);

          router.replace(
            "/login?redirect=/my-orders"
          );

          return;
        }

        setUser(currentUser);
        setLoadingAuth(false);
      }
    );

    return () => unsubscribe();
  }, [router]);

  // =====================================================
  // LOAD USER ORDERS
  // =====================================================

  useEffect(() => {
    if (!user) {
      return;
    }

    setLoadingOrders(true);
    setError("");

    /*
      IMPORTANT:

      We only use userId in the Firestore query.

      We are NOT using:
      orderBy("createdAt", "desc")

      This avoids unnecessary Firestore index/query issues.
    */

    const ordersQuery = query(
      collection(db, "orders"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      ordersQuery,

      (snapshot) => {
        const orderList: Order[] = snapshot.docs.map(
          (document) => {
            const data = document.data();

            return {
              id: document.id,

              orderNumber:
                data.orderNumber ||
                document.id,

              customerName:
                data.customerName ||
                "",

              email:
                data.email ||
                user.email ||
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
          }
        );

        // ==========================================
        // SORT BY CREATED DATE
        // ==========================================

        orderList.sort((a, b) => {
          const timeA =
            a.createdAt?.toMillis
              ? a.createdAt.toMillis()
              : 0;

          const timeB =
            b.createdAt?.toMillis
              ? b.createdAt.toMillis()
              : 0;

          return timeB - timeA;
        });

        setOrders(orderList);
        setLoadingOrders(false);
        setError("");
      },

      (firebaseError: any) => {
        console.error(
          "MY ORDERS FIREBASE ERROR:",
          firebaseError
        );

        console.error(
          "Error Code:",
          firebaseError?.code
        );

        console.error(
          "Error Message:",
          firebaseError?.message
        );

        setOrders([]);

        setError(
          `Unable to load your orders. ${
            firebaseError?.code
              ? `Firebase Error: ${firebaseError.code}`
              : ""
          }`
        );

        setLoadingOrders(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // =====================================================
  // AUTH LOADING
  // =====================================================

  if (loadingAuth) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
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

  // =====================================================
  // USER NOT LOGGED IN
  // =====================================================

  if (!user) {
    return null;
  }

  // =====================================================
  // ORDERS LOADING
  // =====================================================

  if (loadingOrders) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-5xl mb-4">
            📦
          </div>

          <h2 className="text-xl font-bold">
            Loading your orders...
          </h2>
        </div>
      </main>
    );
  }

  // =====================================================
  // MAIN PAGE
  // =====================================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">

      <div className="max-w-6xl mx-auto">

        {/* ==========================================
            HEADER
        ========================================== */}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">

          <div>

            <h1 className="text-4xl font-bold">
              📦 My Orders
            </h1>

            <p className="text-gray-600 mt-2">
              Welcome,{" "}
              <strong>
                {user.displayName ||
                  user.email}
              </strong>
            </p>

          </div>

          <Link
            href="/"
            className="bg-yellow-500 hover:bg-yellow-400 px-6 py-3 rounded-lg font-bold text-center"
          >
            🛍 Continue Shopping
          </Link>

        </div>

        {/* ==========================================
            ERROR
        ========================================== */}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 mb-6">

            <p className="font-semibold">
              ❌ {error}
            </p>

            <p className="text-sm mt-2">
              Please check your Firebase Firestore
              Rules and make sure they are published.
            </p>

          </div>
        )}

        {/* ==========================================
            NO ORDERS
        ========================================== */}

        {!error && orders.length === 0 && (
          <div className="bg-white shadow-xl rounded-xl p-12 text-center">

            <div className="text-6xl mb-5">
              📦
            </div>

            <h2 className="text-2xl font-bold">
              No Orders Yet
            </h2>

            <p className="text-gray-600 mt-2">
              You haven't placed any orders yet.
            </p>

            <Link
              href="/"
              className="inline-block mt-6 bg-yellow-500 hover:bg-yellow-400 px-8 py-3 rounded-lg font-bold"
            >
              Start Shopping
            </Link>

          </div>
        )}

        {/* ==========================================
            ORDERS
        ========================================== */}

        {orders.length > 0 && (
          <div className="space-y-6">

            {orders.map((order) => (

              <div
                key={order.id}
                className="bg-white shadow-xl rounded-xl p-6"
              >

                {/* ==================================
                    ORDER HEADER
                ================================== */}

                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                  <div>

                    <p className="text-sm text-gray-500">
                      Order Number
                    </p>

                    <h2 className="text-xl font-bold break-all">
                      {order.orderNumber}
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                      📅{" "}
                      {formatDate(
                        order.createdAt
                      )}
                    </p>

                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">

                    <span
                      className={`px-4 py-2 rounded-full font-bold text-center ${getStatusStyle(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>

                    <p className="text-2xl font-bold text-green-600">
                      ₹{order.total}
                    </p>

                  </div>

                </div>

                {/* ==================================
                    PRODUCTS
                ================================== */}

                <div className="border-t mt-6 pt-6">

                  <h3 className="text-xl font-bold mb-4">
                    🛍 Ordered Products
                  </h3>

                  {order.products.length === 0 ? (

                    <div className="bg-gray-50 rounded-lg p-4 text-gray-500">
                      No product information available.
                    </div>

                  ) : (

                    <div className="space-y-3">

                      {order.products.map(
                        (product, index) => (

                          <div
                            key={`${product.id}-${index}`}
                            className="flex flex-col sm:flex-row sm:items-center gap-4 border rounded-lg p-4"
                          >

                            {/* PRODUCT IMAGE */}

                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-20 h-20 object-cover rounded-lg border"
                            />

                            {/* PRODUCT INFO */}

                            <div className="flex-1">

                              <p className="font-bold text-lg">
                                {product.name}
                              </p>

                              <p className="text-gray-600">
                                Price: ₹
                                {product.price}
                              </p>

                              <p className="text-gray-600">
                                Quantity:{" "}
                                <strong>
                                  {product.quantity}
                                </strong>
                              </p>

                            </div>

                            {/* PRODUCT TOTAL */}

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

                {/* ==================================
                    PAYMENT + PHONE
                ================================== */}

                <div className="border-t mt-6 pt-5">

                  <div className="flex flex-col sm:flex-row sm:justify-between gap-3">

                    <p>
                      💵{" "}
                      <strong>
                        Payment:
                      </strong>{" "}
                      {order.paymentMethod}
                    </p>

                    <p>
                      📱{" "}
                      <strong>
                        Phone:
                      </strong>{" "}
                      {order.phone}
                    </p>

                  </div>

                </div>

                {/* ==================================
                    ACTION BUTTONS
                ================================== */}

                <div className="border-t mt-6 pt-5 flex flex-col sm:flex-row gap-3">

                  <Link
                    href={`/track?order=${encodeURIComponent(
                      order.orderNumber
                    )}`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-3 rounded-lg font-bold"
                  >
                    🚚 Track Order
                  </Link>

                  <Link
                    href={`/track?order=${encodeURIComponent(
                      order.orderNumber
                    )}`}
                    className="flex-1 bg-gray-900 hover:bg-gray-800 text-white text-center py-3 rounded-lg font-bold"
                  >
                    👁️ View Order
                  </Link>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </main>
  );
}