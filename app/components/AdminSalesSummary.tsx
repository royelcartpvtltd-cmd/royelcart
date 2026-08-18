"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

type Order = {
  id: string;
  status: string;
  total: number;
  createdAt?: any;
};

export default function AdminSalesSummary() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const orderList: Order[] = snapshot.docs.map(
          (document) => {
            const data = document.data();

            return {
              id: document.id,
              status: data.status || "Pending",
              total: Number(data.total || 0),
              createdAt: data.createdAt,
            };
          }
        );

        setOrders(orderList);
        setLoading(false);
      },
      (error) => {
        console.error(
          "Sales summary error:",
          error
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const totalOrders = orders.length;

  const totalSales = orders
    .filter(
      (order) => order.status !== "Cancelled"
    )
    .reduce(
      (sum, order) => sum + order.total,
      0
    );

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const confirmedOrders = orders.filter(
    (order) => order.status === "Confirmed"
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.status === "Shipped"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "Cancelled"
  ).length;

  // Today's date
  const today = new Date();

  const todayOrders = orders.filter(
    (order) => {
      if (!order.createdAt?.toDate) {
        return false;
      }

      const orderDate =
        order.createdAt.toDate();

      return (
        orderDate.getDate() ===
          today.getDate() &&
        orderDate.getMonth() ===
          today.getMonth() &&
        orderDate.getFullYear() ===
          today.getFullYear()
      );
    }
  );

  const todaySales = todayOrders
    .filter(
      (order) => order.status !== "Cancelled"
    )
    .reduce(
      (sum, order) => sum + order.total,
      0
    );

  if (loading) {
    return (
      <div className="mb-8">
        <div className="bg-white shadow rounded-xl p-6 text-center">
          <p className="font-semibold">
            Loading Sales Summary...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">

      {/* Dashboard Title */}

      <div className="mb-5">

        <h2 className="text-2xl font-bold">
          📊 Sales Overview
        </h2>

        <p className="text-gray-500 mt-1">
          Live order and sales statistics
        </p>

      </div>

      {/* Main Summary Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

        {/* Total Orders */}

        <div className="bg-white border shadow-md rounded-xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-gray-500 font-semibold">
                📦 Total Orders
              </p>

              <h3 className="text-3xl font-bold mt-2">
                {totalOrders}
              </h3>
            </div>

            <div className="text-4xl">
              📦
            </div>

          </div>

        </div>

        {/* Total Sales */}

        <div className="bg-white border shadow-md rounded-xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-gray-500 font-semibold">
                💰 Total Sales
              </p>

              <h3 className="text-3xl font-bold text-green-600 mt-2">
                ₹{totalSales}
              </h3>
            </div>

            <div className="text-4xl">
              💰
            </div>

          </div>

        </div>

        {/* Pending */}

        <div className="bg-white border shadow-md rounded-xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-gray-500 font-semibold">
                ⏳ Pending
              </p>

              <h3 className="text-3xl font-bold text-yellow-600 mt-2">
                {pendingOrders}
              </h3>
            </div>

            <div className="text-4xl">
              ⏳
            </div>

          </div>

        </div>

        {/* Delivered */}

        <div className="bg-white border shadow-md rounded-xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-gray-500 font-semibold">
                ✅ Delivered
              </p>

              <h3 className="text-3xl font-bold text-green-600 mt-2">
                {deliveredOrders}
              </h3>
            </div>

            <div className="text-4xl">
              ✅
            </div>

          </div>

        </div>

      </div>

      {/* Second Row */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">

        {/* Confirmed */}

        <div className="bg-white border shadow-md rounded-xl p-5">

          <p className="text-gray-500 font-semibold">
            🟢 Confirmed Orders
          </p>

          <h3 className="text-3xl font-bold text-blue-600 mt-2">
            {confirmedOrders}
          </h3>

        </div>

        {/* Shipped */}

        <div className="bg-white border shadow-md rounded-xl p-5">

          <p className="text-gray-500 font-semibold">
            🚚 Shipped Orders
          </p>

          <h3 className="text-3xl font-bold text-purple-600 mt-2">
            {shippedOrders}
          </h3>

        </div>

        {/* Cancelled */}

        <div className="bg-white border shadow-md rounded-xl p-5">

          <p className="text-gray-500 font-semibold">
            ❌ Cancelled Orders
          </p>

          <h3 className="text-3xl font-bold text-red-600 mt-2">
            {cancelledOrders}
          </h3>

        </div>

        {/* Today's Orders */}

        <div className="bg-white border shadow-md rounded-xl p-5">

          <p className="text-gray-500 font-semibold">
            📅 Today's Orders
          </p>

          <h3 className="text-3xl font-bold text-indigo-600 mt-2">
            {todayOrders.length}
          </h3>

        </div>

      </div>

      {/* Today's Sales */}

      <div className="mt-5 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-xl shadow-md p-6">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>

            <p className="font-bold text-lg">
              💵 Today's Sales
            </p>

            <p className="text-sm mt-1">
              Total sales generated today
            </p>

          </div>

          <div className="text-4xl font-bold">
            ₹{todaySales}
          </div>

        </div>

      </div>

    </div>
  );
}