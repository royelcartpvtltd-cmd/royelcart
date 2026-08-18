"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";

import {
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../firebase/firebase";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] =
    useState(true);

  const [error, setError] = useState("");

  // Check if already logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        if (user) {
          router.replace("/");
        } else {
          setCheckingAuth(false);
        }
      }
    );

    return () => unsubscribe();
  }, [router]);

  const handleRegister = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    // Validation
    if (
      !cleanName ||
      !cleanEmail ||
      !cleanPhone ||
      !password ||
      !confirmPassword
    ) {
      setError(
        "Please fill in all the fields."
      );
      return;
    }

    if (cleanName.length < 2) {
      setError(
        "Please enter your full name."
      );
      return;
    }

    if (cleanPhone.length < 10) {
      setError(
        "Please enter a valid mobile number."
      );
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match."
      );
      return;
    }

    try {
      setLoading(true);

      // Create Firebase Authentication account
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );

      const user = userCredential.user;

      // Update Firebase display name
      await updateProfile(user, {
        displayName: cleanName,
      });

      // Save customer profile in Firestore
      await setDoc(
        doc(db, "customers", user.uid),
        {
          uid: user.uid,
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          createdAt: serverTimestamp(),
        }
      );

      alert(
        "✅ Account Created Successfully"
      );

      router.replace("/");
    } catch (error: any) {
      console.error(
        "Registration Error:",
        error
      );

      switch (error.code) {
        case "auth/email-already-in-use":
          setError(
            "This email is already registered. Please login."
          );
          break;

        case "auth/invalid-email":
          setError(
            "Please enter a valid email address."
          );
          break;

        case "auth/weak-password":
          setError(
            "Password is too weak. Use at least 6 characters."
          );
          break;

        case "auth/operation-not-allowed":
          setError(
            "Email/Password authentication is not enabled in Firebase."
          );
          break;

        case "auth/network-request-failed":
          setError(
            "Network error. Please check your internet connection."
          );
          break;

        default:
          setError(
            "Registration failed. Please try again."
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
            Checking account...
          </p>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-10">

      <div className="w-full max-w-md">

        <div className="bg-white shadow-2xl rounded-2xl p-8">

          {/* Header */}

          <div className="text-center mb-8">

            <div className="text-5xl mb-4">
              🛒
            </div>

            <h1 className="text-3xl font-bold">
              Create Your Account
            </h1>

            <p className="text-gray-500 mt-2">
              Join RoyelCart today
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

          {/* Registration Form */}

          <form
            onSubmit={handleRegister}
            className="space-y-5"
          >

            {/* Name */}

            <div>

              <label
                htmlFor="name"
                className="block font-semibold mb-2"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                autoComplete="name"
                disabled={loading}
                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
              />

            </div>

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

            {/* Phone */}

            <div>

              <label
                htmlFor="phone"
                className="block font-semibold mb-2"
              >
                Mobile Number
              </label>

              <input
                id="phone"
                type="tel"
                placeholder="Enter your mobile number"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value)
                }
                autoComplete="tel"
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
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) =>
                    setPassword(
                      e.target.value
                    )
                  }
                  autoComplete="new-password"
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

              <p className="text-xs text-gray-500 mt-2">
                Minimum 6 characters
              </p>

            </div>

            {/* Confirm Password */}

            <div>

              <label
                htmlFor="confirmPassword"
                className="block font-semibold mb-2"
              >
                Confirm Password
              </label>

              <div className="relative">

                <input
                  id="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(
                      e.target.value
                    )
                  }
                  autoComplete="new-password"
                  disabled={loading}
                  className="w-full border rounded-lg p-3 pr-20 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-600 hover:text-black"
                >
                  {showConfirmPassword
                    ? "Hide"
                    : "Show"}
                </button>

              </div>

            </div>

            {/* Register Button */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg py-4 font-bold text-lg transition"
            >
              {loading
                ? "Creating Account..."
                : "Create Account"}
            </button>

          </form>

          {/* Login Link */}

          <div className="text-center mt-8 pt-6 border-t">

            <p className="text-gray-600">
              Already have an account?
            </p>

            <Link
              href="/login"
              className="inline-block mt-2 font-bold text-yellow-600 hover:text-yellow-700 hover:underline"
            >
              Login
            </Link>

          </div>

        </div>

        {/* Home Link */}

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