"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";

import { auth } from "../firebase/firebase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleResetPassword = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const cleanEmail = email.trim().toLowerCase();

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    // ==========================================
    // EMAIL FORMAT CHECK
    // ==========================================

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      setError(
        "Please enter a valid email address."
      );
      return;
    }

    try {
      setLoading(true);

      // ========================================
      // SEND FIREBASE PASSWORD RESET EMAIL
      // ========================================

      await sendPasswordResetEmail(
        auth,
        cleanEmail
      );

      setSuccess(
        `Password reset email has been sent to ${cleanEmail}. Please check your Gmail inbox and Spam folder.`
      );

      setEmail("");
    } catch (error: any) {
      console.error(
        "Password Reset Error:",
        error
      );

      switch (error.code) {
        case "auth/user-not-found":
          setError(
            "No account was found with this email address."
          );
          break;

        case "auth/invalid-email":
          setError(
            "Please enter a valid email address."
          );
          break;

        case "auth/too-many-requests":
          setError(
            "Too many password reset requests. Please try again later."
          );
          break;

        case "auth/network-request-failed":
          setError(
            "Network error. Please check your internet connection."
          );
          break;

        default:
          setError(
            "Unable to send password reset email. Please try again."
          );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-10">

      <div className="w-full max-w-md">

        {/* ======================================
            CARD
        ====================================== */}

        <div className="bg-white shadow-2xl rounded-2xl p-8">

          {/* ====================================
              HEADER
          ==================================== */}

          <div className="text-center mb-8">

            <div className="text-5xl mb-4">
              🔐
            </div>

            <h1 className="text-3xl font-bold">
              Forgot Password?
            </h1>

            <p className="text-gray-500 mt-2">
              Enter your email and we'll send you
              a password reset link.
            </p>

          </div>

          {/* ====================================
              ERROR
          ==================================== */}

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">

              <p className="font-semibold">
                ❌ {error}
              </p>

            </div>
          )}

          {/* ====================================
              SUCCESS
          ==================================== */}

          {success && (
            <div className="mb-5 bg-green-50 border border-green-200 text-green-700 rounded-lg p-4">

              <p className="font-semibold">
                ✅ {success}
              </p>

            </div>
          )}

          {/* ====================================
              FORM
          ==================================== */}

          <form
            onSubmit={handleResetPassword}
            className="space-y-5"
          >

            {/* EMAIL */}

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

            {/* RESET BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg py-4 font-bold text-lg transition"
            >
              {loading
                ? "Sending Reset Email..."
                : "Send Reset Link"}
            </button>

          </form>

          {/* ====================================
              BACK TO LOGIN
          ==================================== */}

          <div className="text-center mt-8 pt-6 border-t">

            <Link
              href="/login"
              className="font-bold text-blue-600 hover:underline"
            >
              ← Back to Login
            </Link>

          </div>

        </div>

        {/* ======================================
            BACK HOME
        ====================================== */}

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