"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
} from "firebase/auth";

import { auth } from "../firebase/firebase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [checkingAuth, setCheckingAuth] =
    useState(true);

  const [error, setError] =
    useState("");

  // Check if user is already logged in
  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(auth, (user) => {
        if (user) {
          router.replace("/");
        } else {
          setCheckingAuth(false);
        }
      });

    return () => unsubscribe();
  }, [router]);

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      setError(
        "Please enter your email and password."
      );
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      alert("✅ Login Successful");

      router.replace("/");
    } catch (error: any) {
      console.error(
        "Login Error:",
        error
      );

      switch (error.code) {
        case "auth/invalid-credential":
          setError(
            "Invalid email or password."
          );
          break;

        case "auth/user-not-found":
          setError(
            "No account found with this email."
          );
          break;

        case "auth/wrong-password":
          setError(
            "Incorrect password."
          );
          break;

        case "auth/invalid-email":
          setError(
            "Please enter a valid email address."
          );
          break;

        case "auth/too-many-requests":
          setError(
            "Too many failed login attempts. Please try again later."
          );
          break;

        case "auth/network-request-failed":
          setError(
            "Network error. Please check your internet connection."
          );
          break;

        default:
          setError(
            "Login failed. Please try again."
          );
      }
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">

        <div className="text-center">

          <div className="text-4xl mb-4">
            ⏳
          </div>

          <p className="text-lg font-semibold">
            Checking login...
          </p>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-10">

      <div className="w-full max-w-md">

        {/* Login Card */}

        <div className="bg-white shadow-2xl rounded-2xl p-8">

          {/* Logo / Heading */}

          <div className="text-center mb-8">

            <div className="text-5xl mb-4">
              🛒
            </div>

            <h1 className="text-3xl font-bold">
              Welcome to RoyelCart
            </h1>

            <p className="text-gray-500 mt-2">
              Login to your account
            </p>

          </div>

          {/* Error */}

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">

              <p className="font-semibold">
                ❌ {error}
              </p>

            </div>
          )}

          {/* Form */}

          <form
            onSubmit={handleLogin}
            className="space-y-5"
          >

            {/* Email */}

            <div>

              <label
                htmlFor="email"
                className="block font-semibold mb-2"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                autoComplete="email"
                disabled={loading}
                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
              />

            </div>

            {/* Password */}

            <div>

              <label
                htmlFor="password"
                className="block font-semibold mb-2"
              >
                Password
              </label>

              <div className="relative">

                <input
                  id="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(
                      e.target.value
                    )
                  }
                  autoComplete="current-password"
                  disabled={loading}
                  className="w-full border rounded-lg p-3 pr-20 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-600 hover:text-black"
                >
                  {showPassword
                    ? "Hide"
                    : "Show"}
                </button>

              </div>

            </div>

            {/* Forgot Password */}

            <div className="text-right">

              <Link
                href="/forgot-password"
                className="text-sm text-blue-600 hover:underline"
              >
                Forgot Password?
              </Link>

            </div>

            {/* Login Button */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg py-4 font-bold text-lg transition"
            >
              {loading
                ? "Logging in..."
                : "Login"}
            </button>

          </form>

          {/* Register */}

          <div className="text-center mt-8 pt-6 border-t">

            <p className="text-gray-600">
              Don't have an account?
            </p>

            <Link
              href="/register"
              className="inline-block mt-2 font-bold text-yellow-600 hover:text-yellow-700 hover:underline"
            >
              Create New Account
            </Link>

          </div>

        </div>

        {/* Back Home */}

        <div className="text-center mt-6">

          <Link
            href="/"
            className="text-gray-600 hover:text-black font-semibold"
          >
            ← Back to Shopping
          </Link>

        </div>

      </div>

    </main>
  );
}