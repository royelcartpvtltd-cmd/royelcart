"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  collection,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  status: string;
  total: number;
  createdAt?: any;
};

function formatDate(timestamp: any) {
  if (!timestamp?.toDate) {
    return "Date unavailable";
  }

  return timestamp
    .toDate()
    .toLocaleDateString();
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

export default function AdminDashboardPage() {
  const [orders, setOrders] =
    useState<Order[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ==========================================
  // LOAD ORDERS
  // ==========================================

  useEffect(() => {
    setLoading(true);
    setError("");

    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const orderList: Order[] =
          snapshot.docs.map(
            (document) => {
              const data =
                document.data();

              return {
                id: document.id,

                orderNumber:
                  data.orderNumber ||
                  document.id,

                customerName:
                  data.customerName ||
                  "Unknown Customer",

                status:
                  data.status ||
                  "Pending",

                total: Number(
                  data.total || 0
                ),

                createdAt:
                  data.createdAt,
              };
            }
          );

        setOrders(orderList);
        setLoading(false);
      },
      (firebaseError) => {
        console.error(
          "Dashboard Error:",
          firebaseError
        );

        setError(
          "Unable to load dashboard data."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ==========================================
  // STATISTICS
  // ==========================================

  const statistics = useMemo(() => {

    const totalOrders =
      orders.length;

    const pendingOrders =
      orders.filter(
        (order) =>
          order.status === "Pending"
      ).length;

    const confirmedOrders =
      orders.filter(
        (order) =>
          order.status === "Confirmed"
      ).length;

    const shippedOrders =
      orders.filter(
        (order) =>
          order.status === "Shipped"
      ).length;

    const deliveredOrders =
      orders.filter(
        (order) =>
          order.status === "Delivered"
      ).length;

    const cancelledOrders =
      orders.filter(
        (order) =>
          order.status === "Cancelled"
      ).length;

    const totalSales =
      orders
        .filter(
          (order) =>
            order.status !==
            "Cancelled"
        )
        .reduce(
          (sum, order) =>
            sum +
            Number(
              order.total || 0
            ),
          0
        );

    return {
      totalOrders,
      pendingOrders,
      confirmedOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      totalSales,
    };

  }, [orders]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="p-6 lg:p-10">

        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">

          <div className="text-6xl mb-5">
            📊
          </div>

          <h1 className="text-2xl font-bold">
            Loading Dashboard...
          </h1>

          <p className="text-gray-500 mt-2">
            Please wait...
          </p>

        </div>

      </main>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="p-6 lg:p-10">

      {/* ======================================
          HEADER
      ====================================== */}

      <div className="mb-8">

        <h1 className="text-3xl lg:text-4xl font-bold">
          📊 Dashboard
        </h1>

        <p className="text-gray-500 mt-2">
          Welcome to your RoyelCart Admin Panel.
        </p>

      </div>

      {/* ======================================
          ERROR
      ====================================== */}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 mb-8">
          ❌ {error}
        </div>
      )}

      {/* ======================================
          REVENUE CARD
      ====================================== */}

      <div className="bg-black text-white rounded-2xl p-7 mb-8 shadow-xl">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

          <div>

            <p className="text-gray-400">
              Total Sales
            </p>

            <h2 className="text-4xl lg:text-5xl font-bold mt-2">
              ₹{statistics.totalSales.toLocaleString("en-IN")}
            </h2>

            <p className="text-gray-400 mt-2">
              Excluding cancelled orders
            </p>

          </div>

          <div className="text-6xl">
            💰
          </div>

        </div>

      </div>

      {/* ======================================
          STATISTICS
      ====================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">

        {/* TOTAL ORDERS */}

        <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-gray-900">

          <p className="text-gray-500">
            Total Orders
          </p>

          <p className="text-4xl font-bold mt-2">
            {statistics.totalOrders}
          </p>

          <p className="text-sm text-gray-400 mt-2">
            All orders
          </p>

        </div>

        {/* PENDING */}

        <div className="bg-yellow-50 rounded-2xl shadow-lg p-6 border-l-4 border-yellow-500">

          <p className="text-yellow-700 font-semibold">
            Pending
          </p>

          <p className="text-4xl font-bold mt-2">
            {statistics.pendingOrders}
          </p>

        </div>

        {/* CONFIRMED */}

        <div className="bg-blue-50 rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">

          <p className="text-blue-700 font-semibold">
            Confirmed
          </p>

          <p className="text-4xl font-bold mt-2">
            {statistics.confirmedOrders}
          </p>

        </div>

        {/* SHIPPED */}

        <div className="bg-purple-50 rounded-2xl shadow-lg p-6 border-l-4 border-purple-500">

          <p className="text-purple-700 font-semibold">
            Shipped
          </p>

          <p className="text-4xl font-bold mt-2">
            {statistics.shippedOrders}
          </p>

        </div>

        {/* DELIVERED */}

        <div className="bg-green-50 rounded-2xl shadow-lg p-6 border-l-4 border-green-500">

          <p className="text-green-700 font-semibold">
            Delivered
          </p>

          <p className="text-4xl font-bold mt-2">
            {statistics.deliveredOrders}
          </p>

        </div>

        {/* CANCELLED */}

        <div className="bg-red-50 rounded-2xl shadow-lg p-6 border-l-4 border-red-500">

          <p className="text-red-700 font-semibold">
            Cancelled
          </p>

          <p className="text-4xl font-bold mt-2">
            {statistics.cancelledOrders}
          </p>

        </div>

      </div>

      {/* ======================================
          QUICK ACTIONS
      ====================================== */}

      <div className="mb-10">

        <h2 className="text-2xl font-bold mb-5">
          ⚡ Quick Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

          <Link
            href="/admin/orders"
            className="bg-white shadow-lg rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition"
          >
            <div className="text-4xl mb-4">
              📦
            </div>

            <h3 className="text-xl font-bold">
              Manage Orders
            </h3>

            <p className="text-gray-500 mt-2">
              View and manage customer orders.
            </p>
          </Link>

          <Link
            href="/admin/products"
            className="bg-white shadow-lg rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition"
          >
            <div className="text-4xl mb-4">
              🛍️
            </div>

            <h3 className="text-xl font-bold">
              Manage Products
            </h3>

            <p className="text-gray-500 mt-2">
              Add, edit and delete products.
            </p>
          </Link>

          <Link
            href="/admin/customers"
            className="bg-white shadow-lg rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition"
          >
            <div className="text-4xl mb-4">
              👥
            </div>

            <h3 className="text-xl font-bold">
              Customers
            </h3>

            <p className="text-gray-500 mt-2">
              View your customer information.
            </p>
          </Link>

        </div>

      </div>

      {/* ======================================
          RECENT ORDERS
      ====================================== */}

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">

        <div className="p-6 border-b">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

            <div>

              <h2 className="text-2xl font-bold">
                📦 Recent Orders
              </h2>

              <p className="text-gray-500 mt-1">
                Latest customer orders
              </p>

            </div>

            <a
              href="/admin/orders"
              className="bg-black text-white px-5 py-3 rounded-lg font-bold hover:bg-gray-800 transition text-center"
            >
              View All Orders
            </a>

          </div>

        </div>

        {orders.length === 0 ? (

          <div className="p-10 text-center">

            <div className="text-5xl mb-4">
              📦
            </div>

            <p className="text-gray-500">
              No orders found.
            </p>

          </div>

        ) : (

          <div className="divide-y">

            {orders
              .slice(0, 8)
              .map((order) => (

                <div
                  key={order.id}
                  className="p-5 hover:bg-gray-50 transition"
                >

                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                    <div>

                      <p className="font-bold text-lg">
                        📦 {order.orderNumber}
                      </p>

                      <p className="text-gray-600 mt-1">
                        {order.customerName}
                      </p>

                      <p className="text-sm text-gray-400 mt-1">
                        {formatDate(
                          order.createdAt
                        )}
                      </p>

                    </div>

                    <div className="flex items-center gap-4">

                      <span
                        className={`px-3 py-2 rounded-full text-sm font-bold ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>

                      <span className="font-bold text-lg">
                        ₹{order.total}
                      </span>

                    </div>

                  </div>

                </div>

              ))}

          </div>

        )}

      </div>

    </main>
  );
}