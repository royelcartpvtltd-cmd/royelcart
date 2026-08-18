"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

const ADMIN_EMAIL = "royelcartpvt.ltd@gmail.com";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    const isAdmin =
      user.email?.toLowerCase() ===
      ADMIN_EMAIL.toLowerCase();

    if (!isAdmin) {
      router.replace("/");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">🔐</div>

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

  const isAdmin =
    user?.email?.toLowerCase() ===
    ADMIN_EMAIL.toLowerCase();

  if (!user || !isAdmin) {
    return null;
  }

  return <>{children}</>;
}