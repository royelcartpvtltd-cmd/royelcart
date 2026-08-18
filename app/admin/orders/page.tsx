"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";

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

const STATUS_OPTIONS = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function formatDate(timestamp: any) {
  if (!timestamp?.toDate) {
    return "Date unavailable";
  }

  return timestamp.toDate().toLocaleString();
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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [updatingOrder, setUpdatingOrder] = useState<string | null>(
    null
  );

  const [deletingOrder, setDeletingOrder] = useState<string | null>(
    null
  );

  const [error, setError] = useState("");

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
        const orderList: Order[] = snapshot.docs.map(
          (document) => {
            const data = document.data();

            return {
              id: document.id,

              orderNumber:
                data.orderNumber || document.id,

              customerName:
                data.customerName || "",

              email:
                data.email || "",

              phone:
                data.phone || "",

              address:
                data.address || "",

              pincode:
                data.pincode || "",

              status:
                data.status || "Pending",

              total: Number(
                data.total || 0
              ),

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

        setOrders(orderList);
        setLoading(false);
      },
      (firebaseError) => {
        console.error(
          "Admin Orders Error:",
          firebaseError
        );

        setError(
          "Unable to load orders. Please check Firebase permissions."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ==========================================
  // CHANGE ORDER STATUS
  // ==========================================

  const changeStatus = async (
    orderId: string,
    newStatus: string
  ) => {
    try {
      setUpdatingOrder(orderId);

      await updateDoc(
        doc(db, "orders", orderId),
        {
          status: newStatus,
        }
      );
    } catch (error) {
      console.error(
        "Status update error:",
        error
      );

      alert(
        "❌ Failed to update order status."
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  // ==========================================
  // DELETE ORDER
  // ==========================================

  const deleteOrder = async (
    orderId: string,
    orderNumber: string
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete order ${orderNumber}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingOrder(orderId);

      await deleteDoc(
        doc(db, "orders", orderId)
      );

      alert(
        "✅ Order deleted successfully."
      );
    } catch (error) {
      console.error(
        "Delete order error:",
        error
      );

      alert(
        "❌ Failed to delete order."
      );
    } finally {
      setDeletingOrder(null);
    }
  };

  // ==========================================
  // FILTER ORDERS
  // ==========================================

  const filteredOrders = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !searchText ||
        order.orderNumber
          .toLowerCase()
          .includes(searchText) ||
        order.customerName
          .toLowerCase()
          .includes(searchText) ||
        order.phone
          .toLowerCase()
          .includes(searchText) ||
        order.email
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        order.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    orders,
    search,
    statusFilter,
  ]);

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) =>
      order.status === "Pending"
  ).length;

  const confirmedOrders = orders.filter(
    (order) =>
      order.status === "Confirmed"
  ).length;

  const shippedOrders = orders.filter(
    (order) =>
      order.status === "Shipped"
  ).length;

  const deliveredOrders = orders.filter(
    (order) =>
      order.status === "Delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) =>
      order.status === "Cancelled"
  ).length;

  const totalSales = orders
    .filter(
      (order) =>
        order.status !== "Cancelled"
    )
    .reduce(
      (sum, order) =>
        sum + Number(order.total || 0),
      0
    );

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center">

          <div className="text-6xl mb-5">
            📦
          </div>

          <h1 className="text-2xl font-bold">
            Loading Admin Orders...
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
    <main className="max-w-7xl mx-auto px-6 py-10">

      {/* ======================================
          HEADER
      ====================================== */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

        <div>
          <h1 className="text-4xl font-bold">
            📊 Admin Order Dashboard
          </h1>

          <p className="text-gray-600 mt-2">
            Manage and monitor all customer orders.
          </p>
        </div>

        <div className="bg-black text-white px-6 py-4 rounded-xl">
          <p className="text-sm text-gray-300">
            Total Sales
          </p>

          <p className="text-3xl font-bold">
            ₹{totalSales}
          </p>
        </div>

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
          STATISTICS
      ====================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

        {/* Total */}

        <div className="bg-white shadow-lg rounded-xl p-6 border-l-4 border-gray-900">

          <p className="text-gray-500">
            Total Orders
          </p>

          <p className="text-4xl font-bold mt-2">
            {totalOrders}
          </p>

        </div>

        {/* Pending */}

        <div className="bg-yellow-50 shadow-lg rounded-xl p-6 border-l-4 border-yellow-500">

          <p className="text-yellow-700">
            Pending
          </p>

          <p className="text-4xl font-bold mt-2">
            {pendingOrders}
          </p>

        </div>

        {/* Confirmed */}

        <div className="bg-blue-50 shadow-lg rounded-xl p-6 border-l-4 border-blue-500">

          <p className="text-blue-700">
            Confirmed
          </p>

          <p className="text-4xl font-bold mt-2">
            {confirmedOrders}
          </p>

        </div>

        {/* Shipped */}

        <div className="bg-purple-50 shadow-lg rounded-xl p-6 border-l-4 border-purple-500">

          <p className="text-purple-700">
            Shipped
          </p>

          <p className="text-4xl font-bold mt-2">
            {shippedOrders}
          </p>

        </div>

      </div>

      {/* ======================================
          SECOND STATISTICS ROW
      ====================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">

        {/* Delivered */}

        <div className="bg-green-50 shadow-lg rounded-xl p-6 border-l-4 border-green-500">

          <div className="flex justify-between items-center">

            <div>
              <p className="text-green-700">
                Delivered Orders
              </p>

              <p className="text-4xl font-bold mt-2">
                {deliveredOrders}
              </p>
            </div>

            <div className="text-5xl">
              ✅
            </div>

          </div>

        </div>

        {/* Cancelled */}

        <div className="bg-red-50 shadow-lg rounded-xl p-6 border-l-4 border-red-500">

          <div className="flex justify-between items-center">

            <div>
              <p className="text-red-700">
                Cancelled Orders
              </p>

              <p className="text-4xl font-bold mt-2">
                {cancelledOrders}
              </p>
            </div>

            <div className="text-5xl">
              ❌
            </div>

          </div>

        </div>

      </div>

      {/* ======================================
          SEARCH + FILTER
      ====================================== */}

      <div className="bg-white shadow-lg rounded-xl p-6 mb-8">

        <h2 className="text-xl font-bold mb-5">
          🔎 Search & Filter Orders
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Search */}

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search Order Number, Name, Phone or Email..."
            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-yellow-400"
          />

          {/* Status */}

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value
              )
            }
            className="w-full border rounded-lg p-3 bg-white outline-none focus:ring-2 focus:ring-yellow-400"
          >

            <option value="All">
              All Statuses
            </option>

            {STATUS_OPTIONS.map(
              (status) => (
                <option
                  key={status}
                  value={status}
                >
                  {status}
                </option>
              )
            )}

          </select>

        </div>

        <div className="mt-4 text-gray-600">
          Showing{" "}
          <strong>
            {filteredOrders.length}
          </strong>{" "}
          of{" "}
          <strong>
            {orders.length}
          </strong>{" "}
          orders
        </div>

      </div>

      {/* ======================================
          NO ORDERS
      ====================================== */}

      {filteredOrders.length === 0 ? (

        <div className="bg-white shadow-lg rounded-xl p-12 text-center">

          <div className="text-6xl mb-5">
            📦
          </div>

          <h2 className="text-2xl font-bold">
            No Orders Found
          </h2>

          <p className="text-gray-500 mt-2">
            Try changing your search or status filter.
          </p>

        </div>

      ) : (

        /* ====================================
           ORDER LIST
        ==================================== */

        <div className="space-y-6">

          {filteredOrders.map(
            (order) => (

              <div
                key={order.id}
                className="bg-white shadow-xl rounded-xl p-6 border"
              >

                {/* ============================
                    ORDER TOP
                ============================ */}

                <div className="flex flex-col lg:flex-row lg:justify-between gap-6">

                  <div className="flex-1">

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">

                      <h2 className="text-2xl font-bold">
                        📦 {order.orderNumber}
                      </h2>

                      <span
                        className={`px-4 py-2 rounded-full font-bold text-sm w-fit ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>

                    </div>

                    <p className="text-sm text-gray-500 mt-2">
                      📅{" "}
                      {formatDate(
                        order.createdAt
                      )}
                    </p>

                  </div>

                  <div className="text-left lg:text-right">

                    <p className="text-sm text-gray-500">
                      Order Total
                    </p>

                    <p className="text-3xl font-bold text-green-600">
                      ₹{order.total}
                    </p>

                  </div>

                </div>

                {/* ============================
                    CUSTOMER
                ============================ */}

                <div className="border-t mt-6 pt-6">

                  <h3 className="text-xl font-bold mb-4">
                    👤 Customer Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-500">
                        Customer Name
                      </p>

                      <p className="font-bold mt-1">
                        {order.customerName ||
                          "Not available"}
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-500">
                        Email
                      </p>

                      <p className="font-bold mt-1 break-all">
                        {order.email ||
                          "Not available"}
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-500">
                        Phone
                      </p>

                      <p className="font-bold mt-1">
                        {order.phone ||
                          "Not available"}
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-500">
                        PIN Code
                      </p>

                      <p className="font-bold mt-1">
                        {order.pincode ||
                          "Not available"}
                      </p>
                    </div>

                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 mt-4">

                    <p className="text-sm text-gray-500">
                      Delivery Address
                    </p>

                    <p className="font-bold mt-1">
                      {order.address ||
                        "Not available"}
                    </p>

                  </div>

                </div>

                {/* ============================
                    PRODUCTS
                ============================ */}

                <div className="border-t mt-6 pt-6">

                  <h3 className="text-xl font-bold mb-4">
                    🛍 Ordered Products
                  </h3>

                  {order.products.length ===
                  0 ? (

                    <div className="bg-gray-100 rounded-lg p-4 text-gray-600">
                      No product information available.
                    </div>

                  ) : (

                    <div className="space-y-3">

                      {order.products.map(
                        (
                          product,
                          index
                        ) => (

                          <div
                            key={`${product.id}-${index}`}
                            className="flex flex-col sm:flex-row sm:items-center gap-4 border rounded-lg p-4"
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

                              <p className="text-lg font-bold">
                                {
                                  product.name
                                }
                              </p>

                              <p className="text-gray-600 mt-1">
                                ₹
                                {
                                  product.price
                                }{" "}
                                ×{" "}
                                {
                                  product.quantity
                                }
                              </p>

                            </div>

                            <p className="text-xl font-bold">
                              ₹
                              {Number(
                                product.price
                              ) *
                                Number(
                                  product.quantity
                                )}
                            </p>

                          </div>

                        )
                      )}

                    </div>

                  )}

                </div>

                {/* ============================
                    PAYMENT
                ============================ */}

                <div className="border-t mt-6 pt-6">

                  <p>
                    💵{" "}
                    <strong>
                      Payment Method:
                    </strong>{" "}
                    {
                      order.paymentMethod
                    }
                  </p>

                </div>

                {/* ============================
                    ADMIN ACTIONS
                ============================ */}

                <div className="border-t mt-6 pt-6">

                  <h3 className="text-xl font-bold mb-4">
                    ⚙️ Order Management
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    {/* Status */}

                    <select
                      value={order.status}
                      disabled={
                        updatingOrder ===
                        order.id
                      }
                      onChange={(e) =>
                        changeStatus(
                          order.id,
                          e.target.value
                        )
                      }
                      className="w-full border rounded-lg p-3 bg-white font-bold"
                    >

                      {STATUS_OPTIONS.map(
                        (status) => (

                          <option
                            key={status}
                            value={status}
                          >
                            {status}
                          </option>

                        )
                      )}

                    </select>

                    {/* Delete */}

                    <button
                      type="button"
                      disabled={
                        deletingOrder ===
                        order.id
                      }
                      onClick={() =>
                        deleteOrder(
                          order.id,
                          order.orderNumber
                        )
                      }
                      className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white rounded-lg p-3 font-bold"
                    >
                      {deletingOrder ===
                      order.id
                        ? "⏳ Deleting..."
                        : "🗑 Delete Order"}
                    </button>

                  </div>

                </div>

                {/* ============================
                    ORDER ID
                ============================ */}

                <div className="border-t mt-6 pt-4">

                  <p className="text-xs text-gray-400 break-all">
                    Firestore Order ID:{" "}
                    {order.id}
                  </p>

                </div>

              </div>

            )
          )}

        </div>

      )}

    </main>
  );
}