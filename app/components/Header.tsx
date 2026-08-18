"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const ADMIN_EMAIL = "royelcartpvt.ltd@gmail.com";

export default function Header() {
  const { cart } = useCart();
  const { user, logout } = useAuth();
  const router = useRouter();

  const isAdmin =
    user?.email?.toLowerCase() ===
    ADMIN_EMAIL.toLowerCase();

  const handleLogout = async () => {
    try {
      await logout();

      alert("✅ Logged Out Successfully");

      router.push("/login");
    } catch (error) {
      console.error("Logout Error:", error);

      alert("❌ Logout Failed");
    }
  };

  return (
    <header className="bg-yellow-500 text-black p-5 sticky top-0 z-50 shadow-md">

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">

        {/* =========================
            LOGO
        ========================= */}

        <Link
          href="/"
          className="text-3xl font-bold"
        >
          RoyelCart
        </Link>


        {/* =========================
            NAVIGATION
        ========================= */}

        <nav className="flex flex-wrap items-center gap-4 font-semibold">

          {/* HOME */}

          <Link
            href="/"
            className="hover:text-white transition"
          >
            🏠 Home
          </Link>


          {/* CART */}

          <Link
            href="/cart"
            className="hover:text-white transition"
          >
            🛒 Cart ({cart.length})
          </Link>


          {/* =========================
              NOT LOGGED IN
          ========================= */}

          {!user ? (
            <>
              <Link
                href="/login"
                className="hover:text-white transition"
              >
                🔐 Login
              </Link>

              <Link
                href="/register"
                className="hover:text-white transition"
              >
                📝 Register
              </Link>
            </>
          ) : isAdmin ? (

            /* =========================
               ADMIN
            ========================= */

            <>
              {/* ADMIN EMAIL */}

              <span className="text-sm font-medium">
                👤 {user.email}
              </span>


              {/* ADMIN ORDERS */}

              <Link
                href="/admin/orders"
                className="bg-black text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-800 transition"
              >
                ⚙️ Admin Orders
              </Link>


              {/* ADMIN PRODUCTS */}

              <Link
                href="/admin/products"
                className="bg-black text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-800 transition"
              >
                🛍️ Products
              </Link>


              {/* ADMIN DASHBOARD */}

              <Link
                href="/admin"
                className="bg-white px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transition"
              >
                📊 Dashboard
              </Link>


              {/* LOGOUT */}

              <button
                type="button"
                onClick={handleLogout}
                className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
              >
                Logout
              </button>
            </>
          ) : (

            /* =========================
               CUSTOMER
            ========================= */

            <>
              {/* CUSTOMER EMAIL */}

              <span className="text-sm font-medium">
                👤 {user.email}
              </span>


              {/* =========================
                  MY ORDERS
              ========================= */}

              <Link
                href="/my-orders"
                className="bg-white hover:bg-gray-100 px-4 py-2 rounded-lg font-bold transition"
              >
                📦 My Orders
              </Link>


              {/* =========================
                  TRACK ORDER
              ========================= */}

              <Link
                href="/track"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold transition"
              >
                🚚 Track Order
              </Link>


              {/* LOGOUT */}

              <button
                type="button"
                onClick={handleLogout}
                className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
              >
                Logout
              </button>
            </>
          )}

        </nav>

      </div>

    </header>
  );
}