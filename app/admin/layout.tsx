"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    user,
    loading,
    isAdmin,
    logout,
  } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  const [loggingOut, setLoggingOut] =
    useState(false);

  // ==========================================
  // ADMIN ACCESS PROTECTION
  // ==========================================

  useEffect(() => {
    if (loading) {
      return;
    }

    // Not logged in
    if (!user) {
      router.replace("/login");
      return;
    }

    // Logged in but not Admin
    if (!isAdmin) {
      router.replace("/");
      return;
    }
  }, [
    user,
    loading,
    isAdmin,
    router,
  ]);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();

      router.replace("/login");
    } catch (error) {
      console.error(
        "Admin Logout Error:",
        error
      );

      alert(
        "Logout failed. Please try again."
      );

      setLoggingOut(false);
    }
  };

  // ==========================================
  // ACTIVE MENU
  // ==========================================

  const isActive = (
    path: string
  ) => {
    if (path === "/admin") {
      return pathname === "/admin";
    }

    return pathname.startsWith(path);
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-100">

        <div className="text-center">

          <div className="text-6xl mb-5">
            🔐
          </div>

          <h1 className="text-2xl font-bold">
            Checking Admin Access...
          </h1>

          <p className="text-gray-500 mt-2">
            Please wait...
          </p>

        </div>

      </main>
    );
  }

  // ==========================================
  // NOT LOGGED IN
  // ==========================================

  if (!user) {
    return null;
  }

  // ==========================================
  // NOT ADMIN
  // ==========================================

  if (!isAdmin) {
    return null;
  }

  // ==========================================
  // ADMIN MENU
  // ==========================================

  const menuItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: "📊",
    },
    {
      name: "Orders",
      href: "/admin/orders",
      icon: "📦",
    },
    {
      name: "Products",
      href: "/admin/products",
      icon: "🛍️",
    },
    {
      name: "Customers",
      href: "/admin/customers",
      icon: "👥",
    },
    {
      name: "Sales",
      href: "/admin/sales",
      icon: "💰",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ======================================
          MOBILE / TOP HEADER
      ====================================== */}

      <header className="lg:hidden bg-black text-white sticky top-0 z-50">

        <div className="px-4 py-4 flex items-center justify-between">

          <Link
            href="/admin"
            className="font-bold text-lg"
          >
            🛒 RoyelCart Admin
          </Link>

          <Link
            href="/"
            className="text-sm bg-gray-800 px-3 py-2 rounded-lg"
          >
            🏪 Store
          </Link>

        </div>

      </header>

      {/* ======================================
          DESKTOP SIDEBAR
      ====================================== */}

      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-72 bg-black text-white flex-col z-50">

        {/* LOGO */}

        <div className="px-6 py-6 border-b border-gray-800">

          <Link
            href="/admin"
            className="block"
          >
            <div className="text-2xl font-bold">
              🛒 RoyelCart
            </div>

            <div className="text-sm text-gray-400 mt-1">
              Admin Panel
            </div>
          </Link>

        </div>

        {/* ADMIN EMAIL */}

        <div className="px-6 py-5 border-b border-gray-800">

          <p className="text-xs text-gray-500">
            ADMIN ACCOUNT
          </p>

          <p className="text-sm font-semibold mt-1 break-all">
            {user.email}
          </p>

        </div>

        {/* MENU */}

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">

          {menuItems.map((item) => {

            const active =
              isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
                  active
                    ? "bg-yellow-500 text-black"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <span className="text-xl">
                  {item.icon}
                </span>

                <span>
                  {item.name}
                </span>
              </Link>
            );

          })}

        </nav>

        {/* BOTTOM MENU */}

        <div className="px-4 py-5 border-t border-gray-800 space-y-2">

          {/* STORE */}

          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-gray-800 hover:text-white transition font-semibold"
          >
            🏪
            <span>
              Visit Store
            </span>
          </Link>

          {/* LOGOUT */}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-red-400 transition font-semibold"
          >
            🚪
            <span>
              {loggingOut
                ? "Logging out..."
                : "Logout"}
            </span>
          </button>

        </div>

      </aside>

      {/* ======================================
          MAIN AREA
      ====================================== */}

      <div className="lg:ml-72">

        {/* DESKTOP TOP BAR */}

        <div className="hidden lg:flex bg-white border-b px-8 py-4 items-center justify-between sticky top-0 z-40">

          <div>
            <h2 className="text-xl font-bold">
              RoyelCart Admin Panel
            </h2>

            <p className="text-sm text-gray-500">
              Manage your online store
            </p>
          </div>

          <div className="flex items-center gap-3">

            <span className="text-sm text-gray-600">
              👤 Admin
            </span>

            <Link
              href="/"
              className="bg-gray-900 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-800 transition"
            >
              🏪 Store
            </Link>

          </div>

        </div>

        {/* MOBILE MENU */}

        <div className="lg:hidden bg-white border-b px-4 py-3 overflow-x-auto">

          <div className="flex gap-2 min-w-max">

            {menuItems.map((item) => {

              const active =
                isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm ${
                    active
                      ? "bg-yellow-500 text-black"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {item.icon} {item.name}
                </Link>
              );

            })}

          </div>

        </div>

        {/* PAGE CONTENT */}

        {children}

      </div>

    </div>
  );
}