"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import {
  onAuthStateChanged,
  User,
} from "firebase/auth";

import { auth, db } from "../firebase/firebase";

import { useCart } from "../context/CartContext";

export default function CheckoutPage() {
  const router = useRouter();

  const {
    cart,
    removeFromCart,
  } = useCart();

  const [customerName, setCustomerName] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const [address, setAddress] =
    useState("");

  const [pincode, setPincode] =
    useState("");

  const [user, setUser] =
    useState<User | null>(null);

  const [checkingAuth, setCheckingAuth] =
    useState(true);

  const [placingOrder, setPlacingOrder] =
    useState(false);

  // --------------------------------------------------
  // Check Firebase Login
  // --------------------------------------------------

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        (currentUser) => {
          setUser(currentUser);
          setCheckingAuth(false);

          // If customer is not logged in,
          // send them to login page.
          if (!currentUser) {
            router.replace(
              "/login?redirect=/checkout"
            );
          }
        }
      );

    return () => unsubscribe();
  }, [router]);

  // --------------------------------------------------
  // Load logged-in user's information
  // --------------------------------------------------

  useEffect(() => {
    if (!user) return;

    if (user.displayName) {
      setCustomerName(
        user.displayName
      );
    }
  }, [user]);

  // --------------------------------------------------
  // Calculate Total
  // --------------------------------------------------

  const total = cart.reduce(
    (sum, item) =>
      sum +
      Number(item.price) *
        Number(item.quantity),
    0
  );

  // --------------------------------------------------
  // Place Order
  // --------------------------------------------------

  const placeOrder = async () => {
    if (!user) {
      alert(
        "Please login before placing an order."
      );

      router.push(
        "/login?redirect=/checkout"
      );

      return;
    }

    if (cart.length === 0) {
      alert(
        "Your cart is empty."
      );

      router.push("/cart");

      return;
    }

    // Validation

    if (
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !pincode.trim()
    ) {
      alert(
        "Please fill all fields."
      );

      return;
    }

    if (phone.trim().length < 10) {
      alert(
        "Please enter a valid mobile number."
      );

      return;
    }

    if (pincode.trim().length !== 6) {
      alert(
        "Please enter a valid 6-digit PIN Code."
      );

      return;
    }

    try {
      setPlacingOrder(true);

      // --------------------------------------------------
      // Prepare products
      // --------------------------------------------------

      const products = cart.map(
        (item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          quantity: Number(
            item.quantity
          ),
          image: item.image,
        })
      );

      // --------------------------------------------------
      // Generate Order Number
      // --------------------------------------------------

      const now = new Date();

      const year =
        now.getFullYear();

      const month = String(
        now.getMonth() + 1
      ).padStart(2, "0");

      const day = String(
        now.getDate()
      ).padStart(2, "0");

      const randomNumber =
        Math.floor(
          1000 +
            Math.random() *
              9000
        );

      const orderNumber =
        `RC-${year}${month}${day}-${randomNumber}`;

      // --------------------------------------------------
      // Save Order to Firestore
      // --------------------------------------------------

      const orderData = {
        // Customer Information
        userId: user.uid,
        customerName:
          customerName.trim(),
        email:
          user.email || "",
        phone:
          phone.trim(),
        address:
          address.trim(),
        pincode:
          pincode.trim(),

        // Order Information
        orderNumber,
        products,
        total,

        // Payment
        paymentMethod:
          "Cash on Delivery",

        // Status
        status: "Pending",

        // Timestamp
        createdAt:
          serverTimestamp(),
      };

      // Add order
      await addDoc(
        collection(db, "orders"),
        orderData
      );

      // --------------------------------------------------
      // Clear Cart
      // --------------------------------------------------

      cart.forEach((item) => {
        removeFromCart(item.id);
      });

      // --------------------------------------------------
      // Save order number temporarily
      // --------------------------------------------------

      localStorage.setItem(
        "lastOrderNumber",
        orderNumber
      );

      // --------------------------------------------------
      // Success Page
      // --------------------------------------------------

      router.push(
        `/success?order=${encodeURIComponent(
          orderNumber
        )}`
      );

    } catch (error) {
      console.error(
        "Order placement error:",
        error
      );

      alert(
        "❌ Failed to place order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // --------------------------------------------------
  // Loading
  // --------------------------------------------------

  if (checkingAuth) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">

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

  // --------------------------------------------------
  // Not Logged In
  // --------------------------------------------------

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">

        <div className="text-center">

          <div className="text-5xl mb-4">
            🔐
          </div>

          <h1 className="text-2xl font-bold">
            Login Required
          </h1>

          <p className="text-gray-600 mt-2">
            Please login before checkout.
          </p>

        </div>

      </main>
    );
  }

  // --------------------------------------------------
  // Checkout UI
  // --------------------------------------------------

  return (
    <main className="max-w-4xl mx-auto py-10 px-6">

      {/* Heading */}

      <div className="mb-8">

        <h1 className="text-4xl font-bold">
          Checkout
        </h1>

        <p className="text-gray-600 mt-2">
          Complete your delivery information
        </p>

      </div>

      {/* Customer Information */}

      <div className="bg-white shadow-xl rounded-xl p-6 space-y-5">

        <h2 className="text-2xl font-bold">
          👤 Customer Information
        </h2>

        {/* Name */}

        <div>

          <label className="block font-semibold mb-2">
            Full Name
          </label>

          <input
            type="text"
            placeholder="Full Name"
            value={customerName}
            onChange={(e) =>
              setCustomerName(
                e.target.value
              )
            }
            disabled={placingOrder}
            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
          />

        </div>

        {/* Email */}

        <div>

          <label className="block font-semibold mb-2">
            Email
          </label>

          <input
            type="email"
            value={
              user.email || ""
            }
            disabled
            className="w-full border rounded-lg p-3 bg-gray-100 text-gray-600"
          />

        </div>

        {/* Phone */}

        <div>

          <label className="block font-semibold mb-2">
            Mobile Number
          </label>

          <input
            type="tel"
            placeholder="Mobile Number"
            value={phone}
            onChange={(e) =>
              setPhone(
                e.target.value
              )
            }
            disabled={placingOrder}
            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
          />

        </div>

        {/* Address */}

        <div>

          <label className="block font-semibold mb-2">
            Full Address
          </label>

          <textarea
            placeholder="Full Address"
            value={address}
            onChange={(e) =>
              setAddress(
                e.target.value
              )
            }
            disabled={placingOrder}
            className="w-full border rounded-lg p-3 h-28 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
          />

        </div>

        {/* PIN */}

        <div>

          <label className="block font-semibold mb-2">
            PIN Code
          </label>

          <input
            type="text"
            placeholder="6-digit PIN Code"
            value={pincode}
            onChange={(e) =>
              setPincode(
                e.target.value
              )
            }
            maxLength={6}
            disabled={placingOrder}
            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
          />

        </div>

      </div>

      {/* Order Summary */}

      <div className="bg-white shadow-xl rounded-xl p-6 mt-6">

        <h2 className="text-2xl font-bold mb-5">
          🛍 Order Summary
        </h2>

        {cart.length === 0 ? (

          <p className="text-gray-500">
            Your cart is empty.
          </p>

        ) : (

          <div className="space-y-4">

            {cart.map((item) => (

              <div
                key={item.id}
                className="flex items-center gap-4 border-b pb-4"
              >

                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded-lg border"
                />

                <div className="flex-1">

                  <h3 className="font-bold">
                    {item.name}
                  </h3>

                  <p className="text-gray-600">
                    ₹{item.price} ×{" "}
                    {item.quantity}
                  </p>

                </div>

                <p className="font-bold">
                  ₹
                  {Number(item.price) *
                    Number(
                      item.quantity
                    )}
                </p>

              </div>

            ))}

          </div>

        )}

        {/* Total */}

        <div className="border-t mt-5 pt-5 flex justify-between items-center">

          <span className="text-xl font-bold">
            Total
          </span>

          <span className="text-3xl font-bold text-green-600">
            ₹{total}
          </span>

        </div>

      </div>

      {/* Payment */}

      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5 mt-6">

        <h3 className="font-bold text-lg">
          💵 Payment Method
        </h3>

        <p className="mt-2">
          Cash on Delivery
        </p>

      </div>

      {/* Place Order */}

      <button
        onClick={placeOrder}
        disabled={
          placingOrder ||
          cart.length === 0
        }
        className="w-full mt-6 bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-xl py-4 font-bold text-lg"
      >
        {placingOrder
          ? "Placing Order..."
          : "Place Order (Cash on Delivery)"}
      </button>

    </main>
  );
}