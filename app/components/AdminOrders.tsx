"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

type OrderProduct = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

type Order = {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  status: string;
  total: number;
  products: OrderProduct[];
  createdAt?: any;
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("All");

  useEffect(() => {
    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const orderList: Order[] =
          snapshot.docs.map((document) => {
            const data = document.data();

            return {
              id: document.id,
              customerName:
                data.customerName || "",
              phone: data.phone || "",
              address: data.address || "",
              pincode: data.pincode || "",
              status:
                data.status || "Pending",
              total: Number(
                data.total || 0
              ),
              products:
                Array.isArray(
                  data.products
                )
                  ? data.products
                  : [],
              createdAt:
                data.createdAt,
            };
          });

        setOrders(orderList);
        setLoading(false);
      },
      (error) => {
        console.error(
          "Order fetch error:",
          error
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const changeStatus = async (
    orderId: string,
    newStatus: string
  ) => {
    try {
      const orderRef = doc(
        db,
        "orders",
        orderId
      );

      await updateDoc(orderRef, {
        status: newStatus,
      });

      alert(
        "✅ Order status updated"
      );
    } catch (error) {
      console.error(
        "Status update error:",
        error
      );

      alert(
        "❌ Failed to update order status."
      );
    }
  };

  const deleteOrder = async (
    orderId: string
  ) => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this order?"
      );

    if (!confirmDelete) {
      return;
    }

    try {
      await deleteDoc(
        doc(
          db,
          "orders",
          orderId
        )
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
    }
  };

  const filteredOrders = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !searchText ||
        order.customerName
          .toLowerCase()
          .includes(searchText) ||
        order.phone
          .toLowerCase()
          .includes(searchText) ||
        order.id
          .toLowerCase()
          .includes(searchText) ||
        order.pincode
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

  const filteredSales =
    filteredOrders
      .filter(
        (order) =>
          order.status !==
          "Cancelled"
      )
      .reduce(
        (sum, order) =>
          sum + order.total,
        0
      );

  if (loading) {
    return (
      <section className="mt-12">
        <div className="bg-white shadow rounded-xl p-10 text-center">
          <p className="text-xl font-semibold">
            Loading Orders...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-12">

      {/* Header */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

        <h2 className="text-3xl font-bold">
          📦 Customer Orders
        </h2>

        <div className="bg-yellow-500 px-4 py-2 rounded-lg font-bold">
          Total Orders:{" "}
          {orders.length}
        </div>

      </div>

      {/* Search and Filter */}

      <div className="bg-white border shadow-md rounded-xl p-5 mb-6">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Search */}

          <div>

            <label className="block font-bold mb-2">
              🔎 Search Orders
            </label>

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              placeholder="Search by name, phone, PIN or Order ID"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* Status Filter */}

          <div>

            <label className="block font-bold mb-2">
              📋 Filter by Status
            </label>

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
                All Orders
              </option>

              <option value="Pending">
                Pending
              </option>

              <option value="Confirmed">
                Confirmed
              </option>

              <option value="Shipped">
                Shipped
              </option>

              <option value="Delivered">
                Delivered
              </option>

              <option value="Cancelled">
                Cancelled
              </option>

            </select>

          </div>

        </div>

        {/* Filter Summary */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">

          <div className="bg-gray-100 rounded-lg p-4">

            <p className="text-gray-600 font-semibold">
              Showing Orders
            </p>

            <p className="text-2xl font-bold mt-1">
              {filteredOrders.length}
            </p>

          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">

            <p className="text-gray-600 font-semibold">
              Filtered Sales
            </p>

            <p className="text-2xl font-bold text-green-600 mt-1">
              ₹{filteredSales}
            </p>

          </div>

        </div>

      </div>

      {/* No Orders */}

      {filteredOrders.length === 0 ? (

        <div className="bg-white shadow rounded-xl p-10 text-center">

          <div className="text-5xl mb-4">
            🔍
          </div>

          <p className="text-xl font-semibold">
            No matching orders found.
          </p>

          <p className="text-gray-500 mt-2">
            Try changing your search or status filter.
          </p>

        </div>

      ) : (

        <div className="space-y-6">

          {filteredOrders.map(
            (order) => (

              <div
                key={order.id}
                className="bg-white border shadow-md rounded-xl p-6"
              >

                {/* Order Header */}

                <div className="flex flex-col lg:flex-row lg:justify-between gap-6">

                  {/* Customer Information */}

                  <div className="flex-1 space-y-2">

                    <h3 className="text-xl font-bold">
                      👤{" "}
                      {order.customerName}
                    </h3>

                    <p>
                      📱{" "}
                      <strong>
                        Phone:
                      </strong>{" "}
                      {order.phone}
                    </p>

                    <p>
                      📍{" "}
                      <strong>
                        Address:
                      </strong>{" "}
                      {order.address}
                    </p>

                    <p>
                      📮{" "}
                      <strong>
                        PIN:
                      </strong>{" "}
                      {order.pincode}
                    </p>

                    <p className="text-sm text-gray-500 break-all">
                      Order ID:{" "}
                      {order.id}
                    </p>

                    {order.createdAt?.toDate && (
                      <p className="text-sm text-gray-500">
                        📅 Order Date:{" "}
                        {order.createdAt
                          .toDate()
                          .toLocaleString()}
                      </p>
                    )}

                  </div>

                  {/* Status */}

                  <div className="w-full lg:w-56">

                    <p className="font-bold mb-2">
                      Order Status
                    </p>

                    <select
                      value={
                        order.status
                      }
                      onChange={(e) =>
                        changeStatus(
                          order.id,
                          e.target.value
                        )
                      }
                      className="w-full border rounded-lg p-3 bg-white"
                    >

                      <option value="Pending">
                        Pending
                      </option>

                      <option value="Confirmed">
                        Confirmed
                      </option>

                      <option value="Shipped">
                        Shipped
                      </option>

                      <option value="Delivered">
                        Delivered
                      </option>

                      <option value="Cancelled">
                        Cancelled
                      </option>

                    </select>

                    <button
                      onClick={() =>
                        deleteOrder(
                          order.id
                        )
                      }
                      className="mt-4 w-full bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700"
                    >
                      🗑 Delete Order
                    </button>

                  </div>

                </div>

                {/* Ordered Products */}

                <div className="border-t mt-6 pt-6">

                  <h4 className="text-xl font-bold mb-4">
                    🛍 Ordered Products
                  </h4>

                  {order.products
                    .length === 0 ? (

                    <div className="bg-gray-100 rounded-lg p-4 text-gray-600">
                      No product information available for this order.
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
                            className="flex flex-col sm:flex-row sm:items-center gap-4 border rounded-lg p-3"
                          >

                            {/* Product Image */}

                            <img
                              src={
                                product.image
                              }
                              alt={
                                product.name
                              }
                              className="w-20 h-20 object-cover rounded-lg border"
                            />

                            {/* Product Information */}

                            <div className="flex-1">

                              <p className="font-bold text-lg">
                                {
                                  product.name
                                }
                              </p>

                              <p className="text-gray-600">
                                Price: ₹
                                {
                                  product.price
                                }
                              </p>

                              <p className="text-gray-600">
                                Quantity:{" "}
                                <strong>
                                  {
                                    product.quantity
                                  }
                                </strong>
                              </p>

                            </div>

                            {/* Product Total */}

                            <div className="font-bold text-lg">
                              ₹
                              {product.price *
                                product.quantity}
                            </div>

                          </div>

                        )
                      )}

                    </div>

                  )}

                  {/* Order Total */}

                  <div className="mt-5 bg-green-50 border border-green-200 rounded-lg p-4 flex justify-between items-center">

                    <span className="text-lg font-bold">
                      Order Total
                    </span>

                    <span className="text-2xl font-bold text-green-600">
                      ₹
                      {
                        order.total
                      }
                    </span>

                  </div>

                </div>

              </div>

            )
          )}

        </div>

      )}

    </section>
  );
}